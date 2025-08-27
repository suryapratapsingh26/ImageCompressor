const express = require('express');
const multer = require('multer');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Serve frontend files
app.use(express.static('frontend'));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

app.post('/compress', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image file uploaded' });
    }

    const inputPath = req.file.path;
    const originalExtension = path.extname(req.file.originalname).toLowerCase() || '.jpg';
    const outputPath = path.join('uploads', `compressed_${req.file.filename}${originalExtension}`);
    const quality = parseInt(req.body.quality) || 50;
    
    // Path to your C++ compressor executable (removed .exe for Linux)
    const compressorPath = path.join(__dirname, 'image_compressor');

    // Validate quality range
    if (quality < 1 || quality > 100) {
        return res.status(400).json({ error: 'Quality must be between 1 and 100' });
    }

    // Check if compressor executable exists
    if (!fs.existsSync(compressorPath)) {
        console.error(`Compressor not found at: ${compressorPath}`);
        return res.status(500).json({ error: 'Image compressor not found. Please ensure image_compressor is compiled and in the root directory.' });
    }

    // Check if input file exists
    if (!fs.existsSync(inputPath)) {
        console.error(`Input file not found: ${inputPath}`);
        return res.status(400).json({ error: 'Uploaded file not found' });
    }

    console.log(`Compressing image:`);
    console.log(`  Input: ${inputPath}`);
    console.log(`  Output: ${outputPath}`);
    console.log(`  Quality: ${quality}`);
    console.log(`  Compressor: ${compressorPath}`);

    // Execute your C++ compressor
    const command = `"${compressorPath}" "${inputPath}" "${outputPath}" ${quality}`;
    console.log(`Executing: ${command}`);

    exec(command, { cwd: __dirname }, (error, stdout, stderr) => {
        // Log all output for debugging
        if (stdout) console.log(`Stdout: ${stdout}`);
        if (stderr) console.log(`Stderr: ${stderr}`);

        if (error) {
            console.error(`Execution error: ${error.message}`);
            
            // Clean up uploaded file
            fs.unlink(inputPath, (unlinkErr) => {
                if (unlinkErr) console.error(`Failed to cleanup input file: ${unlinkErr}`);
            });
            
            return res.status(500).json({ 
                error: 'Compression failed', 
                details: stderr || error.message 
            });
        }

        // Check if output file was created
        if (!fs.existsSync(outputPath)) {
            console.error(`Output file was not created: ${outputPath}`);
            
            // Clean up uploaded file
            fs.unlink(inputPath, (unlinkErr) => {
                if (unlinkErr) console.error(`Failed to cleanup input file: ${unlinkErr}`);
            });
            
            return res.status(500).json({ error: 'Compression failed - output file not created' });
        }

        try {
            // Get file sizes
            const originalStats = fs.statSync(inputPath);
            const compressedStats = fs.statSync(outputPath);
            
            const originalSizeKB = (originalStats.size / 1024).toFixed(2);
            const compressedSizeKB = (compressedStats.size / 1024).toFixed(2);
            
            console.log(`Compression successful:`);
            console.log(`  Original size: ${originalSizeKB} KB`);
            console.log(`  Compressed size: ${compressedSizeKB} KB`);
            
            // Clean up original uploaded file
            fs.unlink(inputPath, (unlinkErr) => {
                if (unlinkErr) console.error(`Failed to cleanup input file: ${unlinkErr}`);
            });
            
            // Return success response
            res.json({
                success: true,
                originalSize: originalSizeKB,
                compressedSize: compressedSizeKB,
                compressedPath: `/uploads/compressed_${req.file.filename}${originalExtension}`,
                quality: quality,
                message: 'Image compressed successfully'
            });
            
        } catch (statError) {
            console.error(`File stat error: ${statError.message}`);
            
            // Clean up files
            fs.unlink(inputPath, () => {});
            fs.unlink(outputPath, () => {});
            
            return res.status(500).json({ 
                error: 'Failed to read file information', 
                details: statError.message 
            });
        }
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    const compressorPath = path.join(__dirname, 'image_compressor');
    const compressorExists = fs.existsSync(compressorPath);
    
    res.json({
        server: 'running',
        compressor: compressorExists ? 'found' : 'missing',
        compressorPath: compressorPath
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    
    // Check if compressor exists on startup
    const compressorPath = path.join(__dirname, 'image_compressor');
    if (fs.existsSync(compressorPath)) {
        console.log('✓ Image compressor found');
    } else {
        console.log('✗ Image compressor not found at:', compressorPath);
        console.log('Please ensure image_compressor is compiled and in the root directory');
    }
});
