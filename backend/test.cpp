#include <opencv2/opencv.hpp>
#include <iostream>

int main() {
    cv::Mat image = cv::Mat::zeros(100, 100, CV_8UC3);
    if (!image.empty()) {
        std::cout << "OpenCV is working!" << std::endl;
        return 0;
    }
    return -1;
}

                                                        



















