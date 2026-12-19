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
    "gallery2.png",
    "gallery3.png",
    "gallery1.png",
    "gallery9.png",
  ];

  return (
    <>
      <div className="flex justify-center" dir="ltr">
        <Carousel
          showThumbs={false}
          showArrows={true}
          infiniteLoop={true}
          autoPlay={true}
          className="image-carousel-img"
          renderArrowPrev={(onClickHandler, hasPrev, label) =>
            hasPrev && (
              <button
                type="button"
                onClick={onClickHandler}
                title={label}
                aria-label="الصورة السابقة"
                className="gallery-carousel-arrow gallery-carousel-prev"
              >
                ‹
              </button>
            )
          }
          renderArrowNext={(onClickHandler, hasNext, label) =>
            hasNext && (
              <button
                type="button"
                onClick={onClickHandler}
                title={label}
                aria-label="الصورة التالية"
                className="gallery-carousel-arrow gallery-carousel-next"
              >
                ›
              </button>
            )
          }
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
