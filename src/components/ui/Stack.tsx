import React from 'react';
import { View, ViewProps, ViewStyle, StyleProp } from 'react-native';
import { spacing as space } from '../../theme';

type SpaceToken = keyof typeof space;

export interface StackProps extends ViewProps {
  direction?: 'row' | 'column';
  gap?: SpaceToken | number;
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  justify?:
    | 'flex-start'
    | 'center'
    | 'flex-end'
    | 'space-between'
    | 'space-around';
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Stack: React.FC<StackProps> = ({
  direction = 'column',
  gap = 'md',
  align = 'stretch',
  justify = 'flex-start',
  wrap = false,
  style,
  children,
  ...rest
}) => {
  const gapValue = typeof gap === 'number' ? gap : space[gap];
  return (
    <View
      {...rest}
      style={[
        {
          flexDirection: direction,
          gap: gapValue,
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? 'wrap' : 'nowrap',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
