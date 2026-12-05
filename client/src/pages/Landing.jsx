
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import HeroSection from "../components/landing/HeroSection.jsx";
import CategorySection from "../components/landing/CategorySection.jsx";
import FeaturedSection from "../components/landing/FeaturedSection.jsx";
import AboutSection from "../components/landing/AboutSection.jsx";
import WhyChooseUs from "../components/landing/WhyChooseUs.jsx";
import CallToAction from "../components/landing/CallToAction.jsx";

function Landing() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <CategorySection />
        <FeaturedSection />
        <AboutSection />
        <WhyChooseUs />
        <CallToAction />
      </main>

      <Footer />
    </>
  );
}

export default Landing;