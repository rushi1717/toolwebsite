export type UnitFamily = {
  units: Record<string, number>;
  defaultFrom: string;
  defaultTo: string;
  temperature?: boolean;
  fuel?: boolean;
  decimals?: number;
};

export const LENGTH: Record<string, number> = {
  Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000,
  Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344, "Nautical mile": 1852,
};

export const MASS: Record<string, number> = {
  Milligram: 1e-6, Gram: 0.001, Kilogram: 1, Tonne: 1000,
  Ounce: 0.028349523125, Pound: 0.45359237, Stone: 6.35029318,
};

export const VOLUME: Record<string, number> = {
  Milliliter: 0.001, Liter: 1, "Teaspoon (US)": 0.00492892159375, "Tablespoon (US)": 0.01478676478125,
  "Fluid ounce (US)": 0.0295735295625, "Cup (US)": 0.2365882365, "Pint (US)": 0.473176473,
  "Quart (US)": 0.946352946, "Gallon (US)": 3.785411784, "Gallon (UK)": 4.54609,
};

export const AREA: Record<string, number> = {
  "Square millimeter": 1e-6, "Square centimeter": 1e-4, "Square meter": 1, Hectare: 1e4,
  "Square kilometer": 1e6, "Square inch": 0.00064516, "Square foot": 0.09290304,
  "Square yard": 0.83612736, Acre: 4046.8564224,
};

export const SPEED: Record<string, number> = {
  "Meter/second": 1, "Kilometer/hour": 1 / 3.6, "Mile/hour": 0.44704, "Foot/second": 0.3048, Knot: 1852 / 3600,
};

export const TEMPERATURE: Record<string, number> = { Celsius: 1, Fahrenheit: 1, Kelvin: 1 };

export const PRESSURE: Record<string, number> = {
  Pascal: 1, Kilopascal: 1000, Bar: 100000, PSI: 6894.757293168, Atmosphere: 101325, Torr: 133.322368421,
};

export const ENERGY: Record<string, number> = {
  Joule: 1, Kilojoule: 1000, Calorie: 4.184, Kilocalorie: 4184, "Watt-hour": 3600,
  "Kilowatt-hour": 3.6e6, BTU: 1055.05585262,
};

export const POWER: Record<string, number> = {
  Watt: 1, Kilowatt: 1000, Megawatt: 1e6, "Horsepower (mechanical)": 745.6998715823, "Horsepower (metric)": 735.49875,
};

export const FORCE: Record<string, number> = {
  Newton: 1, Kilonewton: 1000, Dyne: 1e-5, "Pound-force": 4.4482216152605, "Kilogram-force": 9.80665,
};

export const TORQUE: Record<string, number> = {
  "Newton meter": 1, "Foot-pound": 1.3558179483314, "Inch-pound": 0.11298482902762, "Kilogram-force meter": 9.80665,
};

export const ANGLE: Record<string, number> = {
  Degree: 1, Radian: 57.29577951308232, Gradian: 0.9, Arcminute: 1 / 60, Arcsecond: 1 / 3600, Turn: 360,
};

export const DATA: Record<string, number> = {
  Bit: 0.125, Byte: 1, Kilobyte: 1000, Kibibyte: 1024, Megabyte: 1e6, Mebibyte: 1048576,
  Gigabyte: 1e9, Gibibyte: 1073741824, Terabyte: 1e12, Tebibyte: 1099511627776,
};

export const FREQUENCY: Record<string, number> = {
  Hertz: 1, Kilohertz: 1000, Megahertz: 1e6, Gigahertz: 1e9, RPM: 1 / 60,
};

export const COOKING_VOLUME: Record<string, number> = {
  Milliliter: 1, Liter: 1000, Teaspoon: 5, Tablespoon: 15, "Cup (US)": 236.5882365, "Fluid ounce (US)": 29.5735295625,
};

export const COOKING_WEIGHT: Record<string, number> = {
  Gram: 1, Kilogram: 1000, Ounce: 28.349523125, Pound: 453.59237,
  "Cup of flour": 120, "Cup of sugar": 200, "Cup of butter": 227,
};

export const TYPOGRAPHY: Record<string, number> = {
  Pixel: 1, Point: 1.3333333, Pica: 16, Inch: 96, Centimeter: 37.795275591, Millimeter: 3.7795275591,
};

/** Base is kilometres per litre; "Liters per 100 km" is reciprocal and handled in the engine. */
export const FUEL: Record<string, number> = {
  "Miles per gallon (US)": 0.4251437075, "Miles per gallon (UK)": 0.3540061899,
  "Kilometers per liter": 1, "Liters per 100 km": 1,
};
