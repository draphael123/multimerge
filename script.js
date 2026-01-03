// File handling and merging logic
let files = [];
let mergedFileBlob = null;
let mergedFileName = '';

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileList = document.getElementById('fileList');
const clearBtn = document.getElementById('clearBtn');
const mergeBtn = document.getElementById('mergeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const resultSection = document.getElementById('resultSection');

// File type icons mapping
const fileIcons = {
    pdf: '📄',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🖼️',
    bmp: '🖼️',
    webp: '🖼️',
    docx: '📝',
    txt: '📃',
    csv: '📊',
    xlsx: '📈',
    default: '📎'
};

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Get file icon
function getFileIcon(fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    return fileIcons[ext] || fileIcons.default;
}

// Add files to the list
function addFiles(newFiles) {
    Array.from(newFiles).forEach(file => {
        if (!files.find(f => f.name === file.name && f.size === file.size)) {
            files.push(file);
        }
    });
    updateFileList();
    updateMergeButton();
}

// Update file list UI
function updateFileList() {
    fileList.innerHTML = '';
    
    files.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        fileItem.innerHTML = `
            <div class="file-info">
                <div class="file-order">${index + 1}</div>
                <div class="file-icon">${getFileIcon(file.name)}</div>
                <div class="file-details">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatFileSize(file.size)}</div>
                </div>
            </div>
            <div class="file-actions">
                <button class="btn-remove" onclick="removeFile(${index})">Remove</button>
            </div>
        `;
        
        fileList.appendChild(fileItem);
    });
}

// Remove file
function removeFile(index) {
    files.splice(index, 1);
    updateFileList();
    updateMergeButton();
}

// Update merge button state
function updateMergeButton() {
    mergeBtn.disabled = files.length === 0;
}

// Drag and drop handlers
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    addFiles(e.dataTransfer.files);
});

uploadArea.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    addFiles(e.target.files);
    fileInput.value = ''; // Reset input
});

// Clear all files
clearBtn.addEventListener('click', () => {
    files = [];
    mergedFileBlob = null;
    updateFileList();
    updateMergeButton();
    resultSection.style.display = 'none';
});

// Merge files
mergeBtn.addEventListener('click', async () => {
    if (files.length === 0) return;
    
    mergeBtn.disabled = true;
    mergeBtn.innerHTML = 'Merging... <span class="loading"></span>';
    
    try {
        const outputFormat = document.querySelector('input[name="outputFormat"]:checked').value;
        
        if (outputFormat === 'pdf') {
            await mergeAsPDF();
        } else {
            await mergeAsZIP();
        }
        
        resultSection.style.display = 'block';
        resultSection.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        alert('Error merging files: ' + error.message);
        console.error(error);
    } finally {
        mergeBtn.disabled = false;
        mergeBtn.innerHTML = 'Merge Files';
        updateMergeButton();
    }
});

// Merge files as PDF
async function mergeAsPDF() {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();
    
    for (const file of files) {
        const ext = file.name.split('.').pop().toLowerCase();
        
        try {
            if (ext === 'pdf') {
                // Add PDF pages
                const fileBytes = await file.arrayBuffer();
                const srcDoc = await PDFDocument.load(fileBytes);
                const pages = await pdfDoc.copyPages(srcDoc, srcDoc.getPageIndices());
                pages.forEach((page) => pdfDoc.addPage(page));
            } else if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext)) {
                // Add image as PDF page
                const fileBytes = await file.arrayBuffer();
                let image;
                
                if (ext === 'png') {
                    image = await pdfDoc.embedPng(fileBytes);
                } else {
                    image = await pdfDoc.embedJpg(fileBytes);
                }
                
                const page = pdfDoc.addPage([image.width, image.height]);
                page.drawImage(image, {
                    x: 0,
                    y: 0,
                    width: image.width,
                    height: image.height,
                });
            } else if (ext === 'txt') {
                // Add text file as PDF page
                const text = await file.text();
                const page = pdfDoc.addPage([612, 792]); // US Letter size
                const fontSize = 12;
                const margin = 50;
                const maxWidth = 512;
                const maxHeight = 692;
                
                page.drawText(text, {
                    x: margin,
                    y: maxHeight,
                    size: fontSize,
                    maxWidth: maxWidth,
                    wordBreaks: [''],
                });
            } else {
                // For other file types, create a placeholder page
                const page = pdfDoc.addPage([612, 792]);
                page.drawText(`File: ${file.name}\n\nThis file type cannot be directly converted to PDF.`, {
                    x: 50,
                    y: 700,
                    size: 12,
                });
            }
        } catch (error) {
            console.error(`Error processing ${file.name}:`, error);
            // Add error page
            const page = pdfDoc.addPage([612, 792]);
            page.drawText(`Error processing: ${file.name}\n${error.message}`, {
                x: 50,
                y: 700,
                size: 12,
            });
        }
    }
    
    const pdfBytes = await pdfDoc.save();
    mergedFileBlob = new Blob([pdfBytes], { type: 'application/pdf' });
    mergedFileName = 'merged_files.pdf';
}

// Merge files as ZIP
async function mergeAsZIP() {
    const zip = new JSZip();
    
    for (const file of files) {
        const fileData = await file.arrayBuffer();
        zip.file(file.name, fileData);
    }
    
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    mergedFileBlob = zipBlob;
    mergedFileName = 'merged_files.zip';
}

// Download merged file
downloadBtn.addEventListener('click', () => {
    if (!mergedFileBlob) return;
    
    const url = URL.createObjectURL(mergedFileBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mergedFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

// Make removeFile available globally for onclick handlers
window.removeFile = removeFile;

