import React from 'react';
import { View, UIManager, ViewProps } from 'react-native';

let LinearGradient: any;
let hasNativeGradient = false;

try {
    // Check if the native component is registered
    if (UIManager.getViewManagerConfig('BVLinearGradient')) {
        LinearGradient = require('react-native-linear-gradient').default;
        hasNativeGradient = true;
    }
} catch (e) {
    console.warn('LinearGradient native module not found, falling back to View');
}

interface SafeLinearGradientProps extends ViewProps {
    colors: string[];
    useAngle?: boolean;
    angle?: number;
}

const SafeLinearGradient: React.FC<SafeLinearGradientProps> = ({ children, colors, style, ...props }) => {
    if (hasNativeGradient && LinearGradient) {
        return (
            <LinearGradient colors={colors} style={style} {...props}>
                {children}
            </LinearGradient>
        );
    }

    // Fallback: Use the first color of the gradient as a solid background
    return (
        <View style={[{ backgroundColor: colors[0] }, style]} {...props}>
            {children}
        </View>
    );
};

export default SafeLinearGradient;
