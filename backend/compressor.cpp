#include <opencv2/opencv.hpp>
#include <vector>
#include <string>
#include <iostream>

int compressImage(const std::string& inputPath, const std::string& outputPath, int quality) {
    cv::Mat image = cv::imread(inputPath);

    if (image.empty()) {
        std::cout << "Error: Could not read image at " << inputPath << std::endl;
        return -1;
    }

    std::vector<int> compression_params;
    
    // Determine compression parameters based on file extension
    std::string extension = outputPath.substr(outputPath.find_last_of(".") + 1);
    
    if (extension == "jpg" || extension == "jpeg") {
        compression_params.push_back(cv::IMWRITE_JPEG_QUALITY);
        compression_params.push_back(quality);
    } else if (extension == "png") {
        compression_params.push_back(cv::IMWRITE_PNG_COMPRESSION);
        int png_level = (100 - quality) / 11; // Map 0-100 quality to 0-9 compression
        compression_params.push_back(png_level);
    } else if (extension == "webp") {                       
        compression_params.push_back(cv::IMWRITE_WEBP_QUALITY);
        compression_params.push_back(quality);
    }
    // Add more formats as needed

    bool success = cv::imwrite(outputPath, image, compression_params);
    if (!success) {
        std::cout << "Error: Failed to write image to " << outputPath << std::endl;
        return -1;
    }
    
    return 0;
}

int main(int argc, char* argv[]) {
    if (argc != 4) {
        std::cout << "Usage: " << argv[0] << " <input_image> <output_image> <quality>" << std::endl;
        return -1;
    }

    std::string input = argv[1];
    std::string output = argv[2];
    int quality = std::stoi(argv[3]);

    int result = compressImage(input, output, quality);

    if (result == 0) {
        std::cout << "Image compressed successfully." << std::endl;
    } else {
        std::cout << "Failed to compress image." << std::endl;
    }

    return result;
}