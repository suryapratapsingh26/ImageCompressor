const imageInput = document.getElementById('imageInput');
const originalSize = document.getElementById('originalSize');
const imagePreview = document.getElementById('imagePreview');
const compressBtn = document.getElementById('compressBtn');
const compressedSize = document.getElementById('compressedSize');
const compressedPreview = document.getElementById('compressedPreview');
const downloadBtn = document.getElementById('downloadBtn');
const savings = document.getElementById('savings');
const reductionValue = document.getElementById('reductionValue');
const savedValue = document.getElementById('savedValue');
const qualityValue = document.getElementById('qualityValue');

let originalFile = null;
let compressedImagePath = null; // Store the server path to compressed image

imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        originalFile = file;
        
        // Show original image size in KB
        const sizeKB = (file.size / 1024).toFixed(2);
        originalSize.textContent = `${sizeKB} KB`;
        
        // Show original image preview
        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreview.src = e.target.result;
        };
        reader.readAsDataURL(file);
        
        // Reset compressed image preview and size
        compressedPreview.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f0f0f0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='16' fill='%23999'%3ENo Image%3C/text%3E%3C/svg%3E";
        compressedSize.textContent = '-- KB';
        savings.textContent = '';
        
        // Reset stats
        reductionValue.textContent = '--%';
        savedValue.textContent = '-- KB';
        qualityValue.textContent = '--%';
        
        // Reset compressed data
        compressedImagePath = null;
        
        // Disable download button until new compression
        downloadBtn.disabled = true;
    }
});

compressBtn.addEventListener('click', async () => {
    if (!originalFile) {
        alert('Please select an image first!');
        return;
    }
    
    // Update button state
    compressBtn.textContent = 'Compressing...';
    compressBtn.disabled = true;
    
    try {
        // Create FormData to send to backend
        const formData = new FormData();
        formData.append('image', originalFile);
        formData.append('quality', '50'); // Compression quality (0-100)
        
        // Call your backend compression API
        const response = await fetch('/compress', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('Compression result:', result);
            
            // Update UI with real compression results from your C++ compressor
            compressedSize.textContent = `${result.compressedSize} KB`;
            
            // Calculate savings percentage
            const originalSizeNum = parseFloat(result.originalSize);
            const compressedSizeNum = parseFloat(result.compressedSize);
            const savingsPercent = (((originalSizeNum - compressedSizeNum) / originalSizeNum) * 100).toFixed(1);
            
            savings.textContent = `${savingsPercent}% Smaller`;
            
            // Show compressed image preview using the server path
            compressedPreview.src = result.compressedPath;
            compressedImagePath = result.compressedPath;
            
            // Update stats display
            reductionValue.textContent = `${savingsPercent}%`;
            savedValue.textContent = `${(originalSizeNum - compressedSizeNum).toFixed(2)} KB`;
            qualityValue.textContent = '50%'; // Based on quality parameter
            
            // Enable download button
            downloadBtn.disabled = false;
            
        } else {
            // Handle API errors
            const errorData = await response.json();
            throw new Error(errorData.error || 'Compression failed');
        }
        
    } catch (error) {
        console.error('Compression error:', error);
        alert(`Compression failed: ${error.message}`);
        
        // Reset UI on error
        compressedPreview.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f0f0f0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='16' fill='%23999'%3ECompression Failed%3C/text%3E%3C/svg%3E";
        compressedSize.textContent = '-- KB';
        savings.textContent = '';
        
    } finally {
        // Reset button state
        compressBtn.textContent = 'Compress Image';
        compressBtn.disabled = false;
    }
});

downloadBtn.addEventListener('click', async () => {
    if (!compressedImagePath || !originalFile) {
        alert('No compressed image available. Please compress an image first.');
        return;
    }
    
    try {
        console.log('Downloading from path:', compressedImagePath);
        
        // Fetch the compressed image from your server
        const response = await fetch(compressedImagePath);
        
        if (response.ok) {
            const blob = await response.blob();
            
            // Create download URL
            const downloadUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = downloadUrl;
            
            // Generate filename for download
            const originalName = originalFile.name;
            const nameWithoutExtension = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
            const fileExtension = originalName.substring(originalName.lastIndexOf('.')) || '.jpg';
            downloadLink.download = `${nameWithoutExtension}_compressed${fileExtension}`;
            
            // Trigger download
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            
            // Clean up memory
            URL.revokeObjectURL(downloadUrl);
            
            console.log('Download completed successfully');
            
        } else {
            throw new Error(`Failed to fetch compressed image: ${response.status} ${response.statusText}`);
        }
        
    } catch (error) {
        console.error('Download error:', error);
        alert(`Download failed: ${error.message}`);
    }
});