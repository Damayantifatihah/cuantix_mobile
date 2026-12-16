import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { CUANTIX_UI } from '@/constants/theme';
import { generateQrMatrix } from '@/utils/qrcode';

const { colors, radius } = CUANTIX_UI;

export default function TicketQrCode({
  value,
  size = 164,
}: {
  value: string;
  size?: number;
}) {
  const matrix = useMemo(() => generateQrMatrix(value), [value]);
  const moduleCount = matrix.length;
  const quietZone = 4;
  const totalUnits = moduleCount + quietZone * 2;

  return (
    <View style={styles.frame}>
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${totalUnits} ${totalUnits}`}
      >
        <Rect x={0} y={0} width={totalUnits} height={totalUnits} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((dark, c) =>
            dark ? (
              <Rect
                key={`${r}-${c}`}
                x={c + quietZone}
                y={r + quietZone}
                width={1}
                height={1}
                fill="#111827"
              />
            ) : null,
          ),
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
