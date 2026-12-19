// Local typings for the Ionicons entry point of react-native-vector-icons.
declare module 'react-native-vector-icons/Ionicons' {
  import { ComponentType } from 'react';
  import { StyleProp, TextStyle } from 'react-native';

  export interface IoniconsProps {
    name: string;
    size?: number;
    color?: string;
    style?: StyleProp<TextStyle>;
    onPress?: () => void;
    accessibilityLabel?: string;
  }

  const Ionicons: ComponentType<IoniconsProps>;
  export default Ionicons;
}
