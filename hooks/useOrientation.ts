import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

export interface OrientationInfo {
  isPortrait: boolean;
  isLandscape: boolean;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
}

export const useOrientation = (): OrientationInfo => {
  const [screenData, setScreenData] = useState(() => {
    const { width, height } = Dimensions.get('screen');
    return {
      width,
      height,
      isPortrait: height > width,
      isLandscape: width > height,
      orientation: (height > width ? 'portrait' : 'landscape') as 'portrait' | 'landscape',
    };
  });

  useEffect(() => {
    const onChange = (result: { screen: ScaledSize }) => {
      const { width, height } = result.screen;
      setScreenData({
        width,
        height,
        isPortrait: height > width,
        isLandscape: width > height,
        orientation: (height > width ? 'portrait' : 'landscape') as 'portrait' | 'landscape',
      });
    };

    const subscription = Dimensions.addEventListener('change', onChange);

    return () => subscription?.remove();
  }, []);

  return screenData;
};

// Hook for responsive design based on screen size
export const useResponsiveDesign = () => {
  const orientation = useOrientation();
  
  const isSmallScreen = orientation.width < 375;
  const isMediumScreen = orientation.width >= 375 && orientation.width < 768;
  const isLargeScreen = orientation.width >= 768 && orientation.width < 1024;
  const isXLargeScreen = orientation.width >= 1024;
  
  const isTablet = orientation.width >= 768;
  const isPhone = orientation.width < 768;
  
  return {
    ...orientation,
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
    isXLargeScreen,
    isTablet,
    isPhone,
    // Responsive values
    padding: isTablet ? 24 : 16,
    fontSize: {
      small: isTablet ? 14 : 12,
      medium: isTablet ? 18 : 16,
      large: isTablet ? 24 : 20,
      xlarge: isTablet ? 32 : 28,
    },
    spacing: {
      xs: isTablet ? 6 : 4,
      sm: isTablet ? 12 : 8,
      md: isTablet ? 20 : 16,
      lg: isTablet ? 32 : 24,
      xl: isTablet ? 48 : 32,
    }
  };
};
