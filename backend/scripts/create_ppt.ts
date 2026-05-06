import PptxGenJS from "pptxgenjs";
import path from "path";
import fs from "fs";

async function createPpt() {
  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();
  
  slide.addText("Welcome to Personalized Learning Platform", {
    x: 1,
    y: 1,
    w: 8,
    h: 1,
    fontSize: 24,
    bold: true,
    color: "363636",
    align: pptx.AlignH.center,
  });
  
  slide.addText(
    "Our platform uses advanced Agentic AI to tailor your learning experience. " +
    "Whether you are looking to master Data Structures, AI, or Web Development, " +
    "we provide the right path for you.",
    {
      x: 1,
      y: 2.5,
      w: 8,
      h: 2,
      fontSize: 18,
      color: "666666",
      align: pptx.AlignH.left,
    }
  );

  const dir = path.resolve(__dirname, "../document");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
  }
  
  const filePath = path.join(dir, "agentic ai.pptx");
  await pptx.writeFile({ fileName: filePath });
  console.log(`PPT created at: ${filePath}`);
}

createPpt().catch(console.error);
