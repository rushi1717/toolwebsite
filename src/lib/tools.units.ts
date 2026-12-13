import type { Tool } from "./tools";
import type { UnitFamily } from "./units";
import {
  ANGLE, AREA, COOKING_VOLUME, COOKING_WEIGHT, DATA, ENERGY, FORCE, FREQUENCY, FUEL,
  LENGTH, MASS, POWER, PRESSURE, SPEED, TEMPERATURE, TORQUE, TYPOGRAPHY, VOLUME,
} from "./units";

const ut = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: UnitFamily): Tool => ({
  slug, name, category: "converters", icon, desc, keywords, family: { type: "unit", config },
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const pairs = (table: Record<string, number>, list: [string, string][]): Tool[] =>
  list.map(([a, b]) =>
    ut(
      `${slugify(a)}-to-${slugify(b)}`,
      `${a} to ${b}`,
      "Uc",
      `Convert ${a.toLowerCase()} to ${b.toLowerCase()} instantly in your browser.`,
      [`${a.toLowerCase()} to ${b.toLowerCase()}`, `${slugify(a)} in ${slugify(b)}`],
      { units: table, defaultFrom: a, defaultTo: b },
    ),
  );

export const UNIT_TOOLS: Tool[] = [
  ut("length-converter", "Length Converter", "Ln", "Convert between millimetres, inches, feet, metres and miles.", ["length", "distance"], { units: LENGTH, defaultFrom: "Centimeter", defaultTo: "Inch" }),
  ut("weight-converter", "Weight Converter", "Wt", "Convert between grams, ounces, pounds and kilograms.", ["weight", "mass"], { units: MASS, defaultFrom: "Kilogram", defaultTo: "Pound" }),
  ut("volume-converter", "Volume Converter", "Vo", "Convert litres, cups, pints and gallons.", ["volume", "capacity"], { units: VOLUME, defaultFrom: "Liter", defaultTo: "Cup (US)" }),
  ut("area-converter", "Area Converter", "Ar", "Convert square metres, square feet and acres.", ["area", "land"], { units: AREA, defaultFrom: "Square meter", defaultTo: "Square foot" }),
  ut("speed-converter", "Speed Converter", "Sp", "Convert km/h, mph, knots and metres per second.", ["speed", "velocity"], { units: SPEED, defaultFrom: "Kilometer/hour", defaultTo: "Mile/hour" }),
  ut("temperature-converter", "Temperature Converter", "Tp", "Convert Celsius, Fahrenheit and Kelvin.", ["temperature", "celsius", "fahrenheit"], { units: TEMPERATURE, defaultFrom: "Celsius", defaultTo: "Fahrenheit", temperature: true, decimals: 2 }),
  ut("pressure-converter", "Pressure Converter", "Pr", "Convert pascals, bar, PSI and atmospheres.", ["pressure", "psi"], { units: PRESSURE, defaultFrom: "Bar", defaultTo: "PSI", decimals: 4 }),
  ut("energy-converter", "Energy Converter", "En", "Convert joules, calories and kilowatt hours.", ["energy", "calories"], { units: ENERGY, defaultFrom: "Kilojoule", defaultTo: "Kilocalorie" }),
  ut("power-converter", "Power Converter", "Pw", "Convert watts, kilowatts and horsepower.", ["power", "horsepower"], { units: POWER, defaultFrom: "Kilowatt", defaultTo: "Horsepower (mechanical)" }),
  ut("force-converter", "Force Converter", "Fc", "Convert newtons, pound-force and kilogram-force.", ["force", "newton"], { units: FORCE, defaultFrom: "Newton", defaultTo: "Pound-force" }),
  ut("torque-converter", "Torque Converter", "Tq", "Convert newton metres, foot-pounds and inch-pounds.", ["torque"], { units: TORQUE, defaultFrom: "Newton meter", defaultTo: "Foot-pound" }),
  ut("angle-converter", "Angle Converter", "An", "Convert degrees, radians and gradians.", ["angle", "radians"], { units: ANGLE, defaultFrom: "Degree", defaultTo: "Radian" }),
  ut("data-storage-converter", "Data Storage Converter", "Db", "Convert bits, bytes, megabytes and gibibytes.", ["data", "bytes"], { units: DATA, defaultFrom: "Megabyte", defaultTo: "Mebibyte", decimals: 4 }),
  ut("frequency-converter", "Frequency Converter", "Fr", "Convert hertz, kilohertz, megahertz and RPM.", ["frequency", "hertz"], { units: FREQUENCY, defaultFrom: "Hertz", defaultTo: "Kilohertz" }),
  ut("cooking-volume-converter", "Cooking Volume Converter", "Cv", "Convert teaspoons, tablespoons, cups and millilitres.", ["cooking", "recipe"], { units: COOKING_VOLUME, defaultFrom: "Cup (US)", defaultTo: "Milliliter", decimals: 2 }),
  ut("cooking-weight-converter", "Cooking Weight Converter", "Cw", "Convert cups of flour, sugar or butter into grams.", ["baking", "grams"], { units: COOKING_WEIGHT, defaultFrom: "Cup of flour", defaultTo: "Gram", decimals: 1 }),
  ut("typography-converter", "Typography Converter", "Ty", "Convert pixels, points, picas and millimetres.", ["pt to px", "typography"], { units: TYPOGRAPHY, defaultFrom: "Point", defaultTo: "Pixel", decimals: 3 }),
  ut("fuel-economy-converter", "Fuel Economy Converter", "Fe", "Convert MPG, km per litre and litres per 100 km.", ["mpg", "fuel"], { units: FUEL, defaultFrom: "Miles per gallon (US)", defaultTo: "Liters per 100 km", fuel: true, decimals: 2 }),

  ...pairs(LENGTH, [["Centimeter", "Inch"], ["Inch", "Centimeter"], ["Meter", "Foot"], ["Foot", "Meter"], ["Kilometer", "Mile"], ["Mile", "Kilometer"], ["Millimeter", "Inch"]]),
  ...pairs(MASS, [["Kilogram", "Pound"], ["Pound", "Kilogram"], ["Gram", "Ounce"], ["Ounce", "Gram"], ["Stone", "Kilogram"], ["Tonne", "Kilogram"]]),
  ...pairs(VOLUME, [["Liter", "Gallon (US)"], ["Gallon (US)", "Liter"], ["Cup (US)", "Milliliter"], ["Tablespoon (US)", "Milliliter"], ["Teaspoon (US)", "Milliliter"]]),
  ...pairs(AREA, [["Square meter", "Square foot"], ["Square foot", "Square meter"], ["Acre", "Square meter"], ["Hectare", "Acre"]]),
  ...pairs(SPEED, [["Kilometer/hour", "Mile/hour"], ["Mile/hour", "Kilometer/hour"], ["Knot", "Kilometer/hour"], ["Meter/second", "Kilometer/hour"]]),
  ...pairs(TEMPERATURE, [["Celsius", "Fahrenheit"], ["Fahrenheit", "Celsius"], ["Celsius", "Kelvin"], ["Kelvin", "Celsius"]]),
  ...pairs(DATA, [["Megabyte", "Gigabyte"], ["Gigabyte", "Megabyte"], ["Mebibyte", "Megabyte"], ["Terabyte", "Gigabyte"]]),
  ...pairs(PRESSURE, [["Bar", "PSI"], ["PSI", "Bar"], ["Atmosphere", "PSI"]]),
  ...pairs(ENERGY, [["Kilocalorie", "Kilojoule"], ["Kilojoule", "Kilocalorie"]]),
  ...pairs(POWER, [["Kilowatt", "Horsepower (mechanical)"], ["Horsepower (mechanical)", "Kilowatt"]]),
  ...pairs(ANGLE, [["Degree", "Radian"], ["Radian", "Degree"]]),
  ...pairs(TYPOGRAPHY, [["Pixel", "Point"], ["Point", "Pixel"], ["Centimeter", "Pixel"]]),
];
