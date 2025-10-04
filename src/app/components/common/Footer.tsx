interface FooterProps {
  textColor?: string;
}

export default function Footer({ textColor = "text-white/40" }: FooterProps) {
  return (
    <footer className={`text-center ${textColor} text-sm mt-24 pb-6`}>
      <p>&copy; {new Date().getFullYear()} Jake McDermott • jake.ie</p>
    </footer>
  );
}
