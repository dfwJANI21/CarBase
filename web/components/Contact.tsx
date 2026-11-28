import SplitHeading from "./SplitHeading";
import MagneticButton from "./MagneticButton";

export default function Contact() {
  return (
    <section id="contact" className="panel">
      <SplitHeading text="Let's talk cars" />
      <MagneticButton href="mailto:hello@example.com">Get in touch</MagneticButton>
    </section>
  );
}
