import { faker } from '@faker-js/faker/locale/de';
import * as fs from 'fs';
import * as path from 'path';

interface GermanLocation {
  plz: string;
  stadt: string;
  bundesland: string;
}

interface GermanPerson {
  vorname: string;
  nachname: string;
  strasse: string;
  hausnummer: string;
  plz: string;
  stadt: string;
  bundesland: string;
  fullAddress: string;
}

// Parse Geonames DE.txt and extract unique PLZ + Stadt combinations
function parseGeonamesData(filePath: string): GermanLocation[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const locationMap = new Map<string, GermanLocation>();

  for (const line of lines) {
    if (!line.trim()) continue;
    
    const columns = line.split('\t');
    if (columns.length < 9) continue;

    const plz = columns[1];
    const bundesland = columns[3];
    let stadt = columns[7]; // admin name3 contains city info

    // Clean up city names
    stadt = stadt
      .replace(/^Kreisfreie Stadt /, '')
      .replace(/^Stadtkreis /, '')
      .replace(/, Stadt$/, '')
      .replace(/, Freie und Hansestadt$/, '')
      .replace(/, Freie Hansestadt$/, '')
      .replace(/^Landkreis /, '')
      .replace(/^Kreis /, '')
      .replace(/-Kreis$/, '')
      .trim();

    // Skip district names (contain "kreis")
    if (stadt.toLowerCase().includes('kreis')) continue;
    
    // Skip common district suffixes (Landkreis patterns)
    const districtPatterns = [
      /allgäu$/i,
      /-Land$/i,
      /^Region /i,
      /^Amt /i,
      /^Verwaltungsgemeinschaft /i,
      /^Harz$/i,
      /^Steinburg$/i,
      /^Harburg$/i,
      /Seenplatte$/i,
      /-Worms$/i,
      /-Hunsrück$/i,
      /-Pfalz$/i,
      /-Eifel$/i,
      /-Taunus$/i,
      /-Odenwald$/i,
      /-Spreewald$/i,
      /-Fläming$/i,
      /^Märkisch-/i,
      /^Oberhavel$/i,
      /^Havelland$/i,
      /^Prignitz$/i,
      /^Uckermark$/i,
      /^Barnim$/i,
      /^Börde$/i,
      /^Burgenland/i,
      /^Saalekreis$/i,
      /^Salzland/i,
      /^Jerichower/i,
      /^Stendal$/i,
      /^Anhalt/i,
      /^Vogtland/i,
      /^Erzgebirg/i,
      /^Mittelsachsen$/i,
      /^Nordsachsen$/i,
      /^Zwickau$/i,
      /^Görlitz$/i,
      /^Bautzen$/i,
      /^Meißen$/i,
      /^Sächsische/i,
      /platte$/i,
      /wald$/i,
      /gau$/i,
    ];
    if (districtPatterns.some(pattern => pattern.test(stadt))) continue;
    
    // Skip if no valid city name
    if (!stadt || stadt.length < 2) continue;

    // Use PLZ as key to avoid duplicates
    if (!locationMap.has(plz)) {
      locationMap.set(plz, { plz, stadt, bundesland });
    }
  }

  return Array.from(locationMap.values());
}

// German street name suffixes
const streetSuffixes = [
  'straße', 'weg', 'allee', 'platz', 'ring', 'gasse', 
  'damm', 'ufer', 'steig', 'pfad', 'chaussee'
];

// Common German street name prefixes
const streetPrefixes = [
  'Berliner', 'Münchner', 'Hamburger', 'Frankfurter', 'Kölner',
  'Haupt', 'Bahnhof', 'Kirch', 'Markt', 'Schul', 'Garten',
  'Wald', 'Berg', 'See', 'Wiesen', 'Linden', 'Eichen', 'Birken',
  'Rosen', 'Blumen', 'Sonnen', 'Mond', 'Stern', 'König', 'Kaiser',
  'Friedrich', 'Wilhelm', 'Ludwig', 'Heinrich', 'Mozart', 'Beethoven',
  'Goethe', 'Schiller', 'Bach', 'Brücken', 'Turm', 'Schloss'
];

function generateStreetName(): string {
  const prefix = streetPrefixes[Math.floor(Math.random() * streetPrefixes.length)];
  const suffix = streetSuffixes[Math.floor(Math.random() * streetSuffixes.length)];
  return prefix + suffix;
}

function generateHausnummer(): string {
  const num = Math.floor(Math.random() * 200) + 1;
  // Sometimes add letter suffix (a, b, c)
  if (Math.random() < 0.15) {
    const letter = String.fromCharCode(97 + Math.floor(Math.random() * 3));
    return `${num}${letter}`;
  }
  return num.toString();
}

interface GeneratorOptions {
  geonamesFilePath?: string;
  useVerifiedOnly?: boolean; // Use only verified major city data
}

export class GermanAddressGenerator {
  private locations: GermanLocation[] = [];

  constructor(options?: GeneratorOptions | string) {
    // Support both old API (string path) and new options object
    const opts: GeneratorOptions = typeof options === 'string' 
      ? { geonamesFilePath: options } 
      : options || {};

    if (opts.useVerifiedOnly) {
      // Use only verified major German cities with correct PLZ
      this.locations = this.getDefaultLocations();
      console.log(`Loaded ${this.locations.length} verified PLZ locations`);
    } else if (opts.geonamesFilePath && fs.existsSync(opts.geonamesFilePath)) {
      this.locations = parseGeonamesData(opts.geonamesFilePath);
      console.log(`Loaded ${this.locations.length} unique PLZ locations from Geonames`);
    } else {
      // Fallback: Use built-in major German cities with correct PLZ
      this.locations = this.getDefaultLocations();
      console.log(`Loaded ${this.locations.length} verified PLZ locations (default)`);
    }
  }

  private getDefaultLocations(): GermanLocation[] {
    return [
      // Berlin
      { plz: '10115', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10117', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10178', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10179', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10243', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10247', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10317', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10405', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10435', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10557', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10623', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10707', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10777', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10785', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '10827', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12043', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12045', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12047', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12049', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12051', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12053', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12055', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12057', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12059', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12099', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12101', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12103', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12105', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12107', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12109', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12157', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12159', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12161', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12163', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12165', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12167', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12169', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12203', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12205', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12207', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12209', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12247', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12249', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12277', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12279', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12305', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12307', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12309', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12347', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12349', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12351', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12353', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12355', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12357', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12359', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12435', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12437', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12439', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12459', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12487', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12489', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12524', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12526', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12527', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12555', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12557', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12559', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12587', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12589', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12619', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12621', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12623', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12627', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12629', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12679', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12681', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12683', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12685', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12687', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '12689', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13051', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13053', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13055', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13057', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13059', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13086', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13088', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13089', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13125', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13127', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13129', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13156', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13158', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13159', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13187', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13189', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13347', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13349', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13351', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13353', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13355', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13357', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13359', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13403', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13405', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13407', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13409', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13435', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13437', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13439', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13465', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13467', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13469', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13503', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13505', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13507', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13509', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13581', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13583', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13585', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13587', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13589', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13591', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13593', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13595', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13597', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13599', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13627', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '13629', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14050', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14052', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14053', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14055', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14057', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14059', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14089', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14109', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14129', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14163', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14165', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14167', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14169', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14193', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14195', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14197', stadt: 'Berlin', bundesland: 'Berlin' },
      { plz: '14199', stadt: 'Berlin', bundesland: 'Berlin' },
      // München
      { plz: '80331', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80333', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80335', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80336', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80337', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80339', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80469', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80538', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80539', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80634', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80636', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80637', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80638', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80639', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80686', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80687', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80689', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80796', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80797', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80798', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80799', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80801', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80802', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80803', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80804', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80805', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80807', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80809', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80933', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80935', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80937', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80939', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80992', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80993', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80995', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80997', stadt: 'München', bundesland: 'Bayern' },
      { plz: '80999', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81241', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81243', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81245', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81247', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81249', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81369', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81371', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81373', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81375', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81377', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81379', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81475', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81476', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81477', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81479', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81539', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81541', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81543', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81545', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81547', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81549', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81667', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81669', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81671', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81673', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81675', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81677', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81679', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81735', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81737', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81739', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81825', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81827', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81829', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81925', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81927', stadt: 'München', bundesland: 'Bayern' },
      { plz: '81929', stadt: 'München', bundesland: 'Bayern' },
      // Hamburg
      { plz: '20095', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20097', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20099', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20144', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20146', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20148', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20149', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20249', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20251', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20253', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20255', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20257', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20259', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20354', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20355', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20357', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20359', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20457', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20459', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20535', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20537', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '20539', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21029', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21031', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21033', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21035', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21037', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21039', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21073', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21075', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21077', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21079', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21107', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21109', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21129', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21147', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '21149', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22041', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22043', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22045', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22047', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22049', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22081', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22083', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22085', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22087', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22089', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22111', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22113', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22115', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22117', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22119', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22143', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22145', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22147', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22149', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22159', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22175', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22177', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22179', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22297', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22299', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22301', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22303', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22305', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22307', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22309', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22335', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22337', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22339', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22359', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22391', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22393', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22395', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22397', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22399', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22415', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22417', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22419', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22453', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22455', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22457', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22459', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22523', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22525', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22527', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22529', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22547', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22549', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22559', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22587', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22589', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22605', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22607', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22609', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22761', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22763', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22765', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22767', stadt: 'Hamburg', bundesland: 'Hamburg' },
      { plz: '22769', stadt: 'Hamburg', bundesland: 'Hamburg' },
      // Köln
      { plz: '50667', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50668', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50670', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50672', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50674', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50676', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50677', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50678', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50679', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50733', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50735', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50737', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50739', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50765', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50767', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50769', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50823', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50825', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50827', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50829', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50858', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50859', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50931', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50933', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50935', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50937', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50939', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50968', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50969', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50996', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50997', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '50999', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51061', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51063', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51065', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51067', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51069', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51103', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51105', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51107', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51109', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51143', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51145', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51147', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      { plz: '51149', stadt: 'Köln', bundesland: 'Nordrhein-Westfalen' },
      // Frankfurt
      { plz: '60306', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60308', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60310', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60311', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60313', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60314', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60316', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60318', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60320', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60322', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60323', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60325', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60326', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60327', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60329', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60385', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60386', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60388', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60389', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60431', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60433', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60435', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60437', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60439', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60486', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60487', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60488', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60489', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60528', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60529', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60549', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60594', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60596', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60598', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      { plz: '60599', stadt: 'Frankfurt am Main', bundesland: 'Hessen' },
      // Stuttgart
      { plz: '70173', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70174', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70176', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70178', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70180', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70182', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70184', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70186', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70188', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70190', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70191', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70192', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70193', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70195', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70197', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70199', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70327', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70329', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70372', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70374', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70376', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70378', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70435', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70437', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70439', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70469', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70499', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70563', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70565', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70567', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70569', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70597', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70599', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70619', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      { plz: '70629', stadt: 'Stuttgart', bundesland: 'Baden-Württemberg' },
      // Düsseldorf
      { plz: '40210', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40211', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40212', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40213', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40215', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40217', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40219', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40221', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40223', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40225', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40227', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40229', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40231', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40233', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40235', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40237', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40239', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40468', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40470', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40472', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40474', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40476', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40477', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40479', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40489', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40545', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40547', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40549', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40589', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40591', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40593', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40595', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40597', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40599', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40625', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40627', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      { plz: '40629', stadt: 'Düsseldorf', bundesland: 'Nordrhein-Westfalen' },
      // Leipzig
      { plz: '04103', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04105', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04107', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04109', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04129', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04155', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04157', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04158', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04159', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04177', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04178', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04179', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04205', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04207', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04209', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04229', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04249', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04275', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04277', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04279', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04288', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04289', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04299', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04315', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04316', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04317', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04318', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04319', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04328', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04329', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04347', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04349', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04356', stadt: 'Leipzig', bundesland: 'Sachsen' },
      { plz: '04357', stadt: 'Leipzig', bundesland: 'Sachsen' },
      // Dortmund
      { plz: '44135', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44137', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44139', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44141', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44143', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44145', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44147', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44149', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44225', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44227', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44229', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44263', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44265', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44267', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44269', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44287', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44289', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44309', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44319', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44328', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44329', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44339', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44357', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44359', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44369', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44379', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      { plz: '44388', stadt: 'Dortmund', bundesland: 'Nordrhein-Westfalen' },
      // Essen
      { plz: '45127', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45128', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45130', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45131', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45133', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45134', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45136', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45138', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45139', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45141', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45143', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45144', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45145', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45147', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45149', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45219', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45239', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45257', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45259', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45276', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45277', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45279', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45289', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45307', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45309', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45326', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45327', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45329', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45355', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45356', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45357', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      { plz: '45359', stadt: 'Essen', bundesland: 'Nordrhein-Westfalen' },
      // Bremen
      { plz: '28195', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28197', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28199', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28201', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28203', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28205', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28207', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28209', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28211', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28213', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28215', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28217', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28219', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28237', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28239', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28259', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28277', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28279', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28307', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28309', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28325', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28327', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28329', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28355', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28357', stadt: 'Bremen', bundesland: 'Bremen' },
      { plz: '28359', stadt: 'Bremen', bundesland: 'Bremen' },
      // Dresden
      { plz: '01067', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01069', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01097', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01099', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01108', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01109', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01127', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01129', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01139', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01156', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01157', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01159', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01169', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01187', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01189', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01217', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01219', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01237', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01239', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01257', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01259', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01277', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01279', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01307', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01309', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01324', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01326', stadt: 'Dresden', bundesland: 'Sachsen' },
      { plz: '01328', stadt: 'Dresden', bundesland: 'Sachsen' },
      // Hannover
      { plz: '30159', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30161', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30163', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30165', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30167', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30169', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30171', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30173', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30175', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30177', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30179', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30419', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30449', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30451', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30453', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30455', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30457', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30459', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30519', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30521', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30539', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30559', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30625', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30627', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30629', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30655', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30657', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      { plz: '30659', stadt: 'Hannover', bundesland: 'Niedersachsen' },
      // Nürnberg
      { plz: '90402', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90403', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90408', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90409', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90411', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90419', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90425', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90427', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90429', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90431', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90439', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90441', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90443', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90449', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90451', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90453', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90455', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90459', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90461', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90469', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90471', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90473', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90475', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90478', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90480', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90482', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90489', stadt: 'Nürnberg', bundesland: 'Bayern' },
      { plz: '90491', stadt: 'Nürnberg', bundesland: 'Bayern' },
    ];
  }

  getRandomLocation(): GermanLocation {
    return this.locations[Math.floor(Math.random() * this.locations.length)];
  }

  generatePerson(): GermanPerson {
    const location = this.getRandomLocation();
    const vorname = faker.person.firstName();
    const nachname = faker.person.lastName();
    const strasse = generateStreetName();
    const hausnummer = generateHausnummer();

    return {
      vorname,
      nachname,
      strasse,
      hausnummer,
      plz: location.plz,
      stadt: location.stadt,
      bundesland: location.bundesland,
      fullAddress: `${vorname} ${nachname}\n${strasse} ${hausnummer}\n${location.plz} ${location.stadt}`,
    };
  }

  generatePersons(count: number): GermanPerson[] {
    return Array.from({ length: count }, () => this.generatePerson());
  }

  getLocationsCount(): number {
    return this.locations.length;
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  const useVerified = args.includes('--verified');
  const count = parseInt(args.find(a => !a.startsWith('-') && !isNaN(parseInt(a))) || '10', 10);
  const geonamesPath = args.find(a => a.endsWith('.txt')) || './geonames_data/DE.txt';

  const generator = new GermanAddressGenerator({
    geonamesFilePath: useVerified ? undefined : geonamesPath,
    useVerifiedOnly: useVerified,
  });
  console.log(`\nGenerating ${count} German addresses:\n`);

  const persons = generator.generatePersons(count);
  persons.forEach((person, i) => {
    console.log(`--- Person ${i + 1} ---`);
    console.log(person.fullAddress);
    console.log(`Bundesland: ${person.bundesland}`);
    console.log('');
  });

  console.log('Usage: npx tsx german-address-generator.ts [count] [--verified] [geonames.txt]');
  console.log('  --verified: Use only verified major German cities (recommended)');
}

export default GermanAddressGenerator;
