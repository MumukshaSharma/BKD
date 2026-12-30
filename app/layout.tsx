import "@fontsource-variable/dm-sans";
import "@fontsource/fraunces/latin-600.css";
import "./style.css";
export const metadata = {
  title: "BKD | Everyday essentials",
  description: "Browse groceries and everyday essentials for pickup at BKD.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
