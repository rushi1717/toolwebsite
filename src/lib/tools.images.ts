import type { Tool } from "./tools";
import type { ImageOpConfig } from "@/components/tools/families/ImageOp";

const it = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: ImageOpConfig, tag?: "New" | "Popular"): Tool => ({
  slug, name, category: "image", icon, desc, keywords, tag, family: { type: "image", config },
});

export const IMAGE_TOOLS: Tool[] = [
  it("image-scale", "Image Scale by Percent", "Sc", "Shrink or grow an image by a percentage.", ["scale", "percent"], { op: "scale" }),
  {
    slug: "image-crop-center", name: "Image Crop", category: "image", icon: "Cr",
    desc: "Crop images freehand or to exact sizes and aspect ratios. Drag the crop box, rotate, flip and download, all in your browser.",
    keywords: ["crop", "trim", "free crop", "aspect ratio", "circle crop", "rotate", "flip"],
    family: { type: "imageCrop", config: {} },
  },
  it("image-pad", "Image Pad to 4:3", "Pd", "Add white padding around an image to a 4:3 frame.", ["pad", "letterbox"], { op: "pad" }),
  it("image-rotate", "Image Rotate", "Rt", "Rotate an image by any angle.", ["rotate", "straighten"], { op: "rotate" }),
  it("image-flip-horizontal", "Flip Image Horizontally", "Fh", "Mirror an image left to right.", ["flip", "mirror"], { op: "flip-h" }),
  it("image-flip-vertical", "Flip Image Vertically", "Fv", "Mirror an image top to bottom.", ["flip", "mirror"], { op: "flip-v" }),
  it("image-round-corners", "Round Image Corners", "Rc", "Give an image rounded or circular corners.", ["corners", "radius"], { op: "round" }),
  it("image-blur", "Blur Image", "Bl", "Soften an image with a blur.", ["blur", "soften"], { op: "blur" }),
  it("image-grayscale", "Grayscale Image", "Gs", "Convert an image to black and white.", ["grayscale", "mono"], { op: "grayscale" }),
  it("image-sepia", "Image Sepia", "Sp", "Apply a warm sepia tone.", ["sepia", "vintage"], { op: "sepia" }),
  it("image-invert", "Invert Image Colors", "Iv", "Flip every colour to its negative.", ["invert", "negative"], { op: "invert" }),
  it("image-brightness", "Image Brightness", "Br", "Lighten or darken an image.", ["brightness"], { op: "brightness" }),
  it("image-contrast", "Image Contrast", "Cn", "Increase or reduce contrast.", ["contrast"], { op: "contrast" }),
  it("image-saturate", "Image Saturation", "Sa", "Boost or mute colour intensity.", ["saturation"], { op: "saturate" }),
  it("image-hue", "Image Hue Shift", "Hu", "Rotate the hue of every pixel.", ["hue"], { op: "hue" }),
  it("image-pixelate", "Pixelate Image", "Px", "Turn an image into blocks of colour.", ["pixelate", "mosaic"], { op: "pixelate" }),
  it("image-threshold", "Threshold Image", "Th", "Reduce an image to pure black and white.", ["threshold"], { op: "threshold" }),
  it("image-posterize", "Image Posterize", "Po", "Cut an image down to a few flat tones.", ["posterize"], { op: "posterize" }),
  it("image-to-webp", "Image to WebP", "Wp", "Convert any image to WebP.", ["webp"], { op: "compress", format: "webp" }),
];
