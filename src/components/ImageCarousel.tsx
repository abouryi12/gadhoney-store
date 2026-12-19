import { useContext, useState } from "react";
import { Carousel } from "react-responsive-carousel";
import { LanguageContext } from "./LanguageContext";
import Spinner from "../components/Spinner";

export default function Gallery() {
  // const { language } = useContext(LanguageContext) as {
  //     language: string;
  //     setLanguage: (language: string) => void;
  // };
  const [isLoading, setIsLoading] = useState(true);
  const imageLoaded = () => {
    setIsLoading(false);
  };

  const apiaryPhotos = [
    "story-apiary/apiary-01.jpeg",
    "story-apiary/apiary-02.jpeg",
    "story-apiary/apiary-03.jpeg",
    "story-apiary/apiary-04.jpeg",
    "story-apiary/apiary-05.jpeg",
    "story-apiary/apiary-06.jpeg",
    "story-apiary/apiary-07.jpg",
  ];
  const existingGalleryPhotos = [
    "gallery7.png",
    "gallery2.png",
    "gallery3.png",
    "gallery4.png",
    "gallery5.png",
    "gallery6.png",
    "gallery1.png",
    "gallery8.png",
    "gallery9.png",
    "gallery10.png",
    "HHkuva5.jpg",
  ];

  return (
    <>
      <div className="flex justify-center" dir="ltr">
        <Carousel
          showThumbs={true}
          infiniteLoop={true}
          autoPlay={true}
          className="image-carousel-img"
        >
          {[...apiaryPhotos, ...existingGalleryPhotos].map((image, index) => (
            <div key={image}>
              {isLoading && <Spinner />}
              <img
                src={image}
                alt={`Gad Honey apiary ${index + 1}`}
                onLoad={imageLoaded}
              />
            </div>
          ))}
        </Carousel>
      </div>
    </>
  );
}
