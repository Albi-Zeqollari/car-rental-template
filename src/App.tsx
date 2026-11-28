import { useState } from 'react';
import { BookingDialog } from './components/BookingDialog';
import { DemoBanner } from './components/Demo';
import { Fleet } from './components/Fleet';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ConditionsAndFaq, Contact, Footer, HowItWorks, Locations, Reviews, StickyActions, WhyUs } from './components/Sections';
import type { Car } from './config';
import { useDocumentMeta } from './lang';
import { useAvailability, useSearch } from './state';

export function App() {
  useDocumentMeta('meta.title', 'meta.description');
  const availability = useAvailability();
  const [search, setSearch] = useSearch();
  const [openCar, setOpenCar] = useState<Car | null>(null);

  return (
    <>
      <DemoBanner />
      <Header />
      <main>
        <Hero search={search} onSearch={setSearch} />
        <Fleet search={search} availability={availability} onOpen={setOpenCar} />
        <WhyUs />
        <HowItWorks />
        <Locations />
        <ConditionsAndFaq />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <StickyActions />
      {openCar && <BookingDialog key={openCar.id} car={openCar} search={search} onClose={() => setOpenCar(null)} />}
    </>
  );
}
