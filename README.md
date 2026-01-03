# File Merger Website

A modern web application that allows you to merge multiple file types into a single master file. Supports PDFs, images (JPG, PNG, GIF, BMP, WEBP), text files, and more.

## Features

- ✨ **Modern, Beautiful UI** - Clean and intuitive interface with drag-and-drop support
- 📄 **PDF Merging** - Combine multiple PDF files into one
- 🖼️ **Image to PDF** - Convert and merge images into PDF format
- 📦 **ZIP Archiving** - Combine files into a ZIP archive
- 🎯 **Multiple File Types** - Support for PDF, JPG, PNG, GIF, BMP, WEBP, DOCX, TXT, CSV, XLSX
- 📱 **Responsive Design** - Works on desktop and mobile devices
- ⚡ **Client-Side Processing** - All processing happens in your browser (no server uploads)

## Supported File Types

### Fully Supported (Converted to PDF)
- **PDF** - Directly merged into output PDF
- **Images** - JPG, JPEG, PNG, GIF, BMP, WEBP (converted to PDF pages)
- **Text Files** - TXT files (converted to PDF pages)

### Archive Mode (ZIP)
- All file types can be combined into a ZIP archive
- Original files are preserved in the archive

## Usage

1. **Open the Website**
   - Simply open `index.html` in a modern web browser
   - No installation or server required!

2. **Add Files**
   - Drag and drop files onto the upload area, or
   - Click the upload area to browse and select files
   - Files will appear in a list with preview information

3. **Choose Output Format**
   - **Merge as PDF** - Combines PDFs and converts images/text to PDF pages
   - **Combine as ZIP Archive** - Packages all files into a ZIP file

4. **Merge Files**
   - Click the "Merge Files" button
   - Wait for processing to complete

5. **Download**
   - Click "Download Merged File" to save your merged file

## File Reordering

Files are processed in the order they appear in the list. To change the order:
1. Remove files you want to reorder
2. Add them again in your desired order

## Browser Compatibility

This application uses modern web APIs and requires:
- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Opera 74+

## Technical Details

- **PDF Processing**: Uses [pdf-lib](https://pdf-lib.js.org/) library
- **ZIP Creation**: Uses [JSZip](https://stuk.github.io/jszip/) library
- **Client-Side Only**: All processing happens in your browser - your files never leave your device

## Privacy

- All file processing happens locally in your browser
- No files are uploaded to any server
- Complete privacy and security

## Limitations

- Large files may take longer to process
- Some file types (DOCX, XLSX, CSV) are included in ZIP archives but not converted to PDF
- Maximum file size is limited by browser memory

## License

Free to use and modify for personal or commercial projects.

