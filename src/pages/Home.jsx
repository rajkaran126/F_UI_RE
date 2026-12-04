import HeroSection from '../components/home/HeroSection';
import DualMarquee from '../components/home/DualMarquee';
import AboutNexora from '../components/home/AboutNexora';
import Departments from '../components/home/Departments';
import TheEdit from '../components/home/TheEdit';
import Spotlight from '../components/home/Spotlight';
import LaunchOffer from '../components/home/LaunchOffer';
import ServiceGuarantees from '../components/home/ServiceGuarantees';
import PartnerMarquee from '../components/home/PartnerMarquee';
import Testimonials from '../components/home/Testimonials';

export default function Home() {
  return (
    <>
      <HeroSection />
      <DualMarquee />
      <AboutNexora />
      <Departments />
      <TheEdit />
      <Spotlight />
      <LaunchOffer />
      <ServiceGuarantees />
      <PartnerMarquee />
      <Testimonials />
    </>
  );
}
