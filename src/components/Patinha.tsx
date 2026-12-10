import Svg, { Ellipse } from 'react-native-svg';

interface PatinhaProps {
  tamanho?: number;
  cor?: string;
}

export default function Patinha({
  tamanho = 44,
  cor = '#205C43',
}: PatinhaProps) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
      <Ellipse cx="50" cy="65" rx="25" ry="20" fill={cor} />
      <Ellipse cx="19" cy="38" rx="11" ry="15" fill={cor} transform="rotate(-25 19 38)" />
      <Ellipse cx="40" cy="20" rx="11" ry="15" fill={cor} transform="rotate(-8 40 20)" />
      <Ellipse cx="64" cy="20" rx="11" ry="15" fill={cor} transform="rotate(8 64 20)" />
      <Ellipse cx="83" cy="38" rx="11" ry="15" fill={cor} transform="rotate(25 83 38)" />
    </Svg>
  );
}
