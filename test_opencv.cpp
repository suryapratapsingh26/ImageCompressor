#include <opencv2/opencv.hpp>
#include <iostream>

int main() {
    std::cout << "OpenCV version: " << CV_VERSION << std::endl;
    
    // Create a simple test image
    cv::Mat testImage(100, 100, CV_8UC3, cv::Scalar(255, 0, 0)); // Blue image
    bool success = cv::imwrite("test_output.jpg", testImage);
    
    if (success) {
        std::cout << "Test image created successfully!" << std::endl;
    } else {
        std::cout << "Failed to create test image!" << std::endl;
    }
    
    return 0;
}