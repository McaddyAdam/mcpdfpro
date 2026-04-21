const express = require('express')
const bodyParser = require('body-parser')
const mergeRouter = require('./routes/merge');
const splitRouter = require('./routes/split');
const editorRouter = require('./routes/editor');
const watermarkRouter = require('./routes/watermark');
const deleteRouter = require('./routes/delete');
const pageNoRoute = require('./routes/pageno');
const rotatePdf = require('./routes/rotate');
const pdfToWord = require('./routes/pdf-to-word')
const pdfToExcel = require('./routes/pdftoexcel')
const pdfToPpt = require('./routes/pdf-to-ppt')
const pdfToPng = require('./routes/pdf-to-png')
const pdfToJpg = require('./routes/pdf-to-jpg')
const pdfToJson = require('./routes/pdf-to-json');
const pdfToTiff = require('./routes/pdf-to-tiff')
const pdfToTxt = require('./routes/pdf-to-txt')
const wordToPdf = require('./routes/word-to-pdf')
const contactRouter = require('./routes/contact')
const esignRouter = require('./routes/esign')
const compressRouter = require('./routes/compress')
const protectPdf = require('./routes/protect-pdf')
const unlockPdf = require('./routes/unlock-pdf')
const jpgToPdf = require('./routes/jpg-to-pdf')
const pngToPdf = require('./routes/png-to-pdf')
const htmlToPdf = require('./routes/html-to-pdf')
const tiffToPdf = require('./routes/tiff-to-pdf')
const txtToPdf = require('./routes/txt-to-pdf')
const excelToPdf = require('./routes/excel-to-pdf')
const pptToPdf = require('./routes/ppt-to-pdf')
const redactPdf = require('./routes/redact-pdf')
const repairPdf = require('./routes/repair-pdf')
const cors = require('cors');

const app = express();
const path = require('path');

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));
app.set('views', path.join(__dirname, '/views'))
app.set('view engine', 'ejs')
app.use(express.static(path.join(__dirname, 'public')));
app.use(mergeRouter);
app.use(splitRouter);
app.use(editorRouter);
app.use(watermarkRouter);
app.use(deleteRouter);
app.use(pageNoRoute);
app.use(rotatePdf);
app.use(pdfToWord);
app.use(pdfToExcel);
app.use(pdfToPpt);
app.use(pdfToPng);
app.use(pdfToJpg);
app.use(pdfToJson)
app.use(pdfToTiff)
app.use(pdfToTxt);
app.use(wordToPdf)
app.use(contactRouter)
app.use(esignRouter)
app.use(compressRouter)
app.use(protectPdf)
app.use(unlockPdf)
app.use(jpgToPdf)
app.use(pngToPdf)
app.use(htmlToPdf)
app.use(tiffToPdf)
app.use(txtToPdf)
app.use(excelToPdf)
app.use(pptToPdf)
app.use(redactPdf)
app.use(repairPdf)
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`McPDF Pro server is running on port ${PORT}`);
});
