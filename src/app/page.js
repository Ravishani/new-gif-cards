import Image from "next/image";
import Header from "./layouts/header";
import Banner from "./components/banner";
import GiftCardProducts from "./components/GiftCardProducts";
import Slider from "./components/slider";
import GiftGallery from "./components/GiftGallery";
import Bill from "./components/bill";
import SliderBanner from "./components/sliderBanner";

export default function Home() {
  return (
  <>
  <SliderBanner/>
  <GiftCardProducts/>
    <Slider/>
  <GiftGallery/>
  <Bill/>
  </>
  );
}
