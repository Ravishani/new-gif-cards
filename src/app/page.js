import Image from "next/image";
import Header from "./layouts/header";
import Banner from "./components/banner";
import GiftCardProducts from "./components/GiftCardProducts";
import Slider from "./components/slider";
import GiftGallery from "./components/GiftGallery";

export default function Home() {
  return (
  <>
  <Banner/>
  <Slider/>
  <GiftCardProducts/>
  <GiftGallery/>
  </>
  );
}
