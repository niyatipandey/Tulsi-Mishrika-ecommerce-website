
import { Link } from 'react-router-dom';
import { Container, Section } from '@/components/layout';
import { Button } from '@/components/common';

export default function Story() {
  return (
    <>
      {/* Hero Section */}
      <Section background="cream-light" className="py-16 md:py-24">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block mb-4 text-gold font-semibold text-sm tracking-wide uppercase">
              OUR STORY
            </span>

            <h1 className="text-5xl md:text-6xl font-serif font-bold text-brown-dark mb-6">
              A Journey Rooted in the Heritage of Mathura
            </h1>

            <p className="text-xl text-brown-medium leading-relaxed">
              From the heart of Baldev, Mathura, we celebrate tradition,
              heritage and the timeless sweetness of Dhaga Mishri.
            </p>
          </div>
        </Container>
      </Section>

      {/* Our Story Section */}
      <Section background="white" className="py-16 md:py-20">
        <Container>
          <div className="max-w-4xl mx-auto">

            <div className="mb-10">
              <h2 className="text-3xl font-serif font-bold text-brown-dark mb-6">
                Our Roots in Baldev
              </h2>

              <p className="text-lg text-brown-medium leading-relaxed mb-6">
                Every tradition has a story, and ours begins in the culturally
                rich land of Mathura, in the historic town of Baldev.
              </p>

              <p className="text-lg text-brown-medium leading-relaxed">
                Known for its deep-rooted traditions and the revered
                Shri Dauji Maharaj Temple, Baldev holds a special place in
                the cultural heritage of this region. It is a place where
                faith, heritage and traditional flavours continue to be
                cherished across generations.
              </p>
            </div>

            <div className="mb-10">
              <h2 className="text-3xl font-serif font-bold text-brown-dark mb-6">
                Inspired by Tradition
              </h2>

              <p className="text-lg text-brown-medium leading-relaxed mb-6">
                Inspired by the cultural richness of our hometown,
                MADHU वन was envisioned with a desire to celebrate a
                timeless part of Indian food culture — Dhaga Mishri.
              </p>

              <p className="text-lg text-brown-medium leading-relaxed">
                Our inspiration comes from the simplicity of traditional
                Indian sweets, the beauty of our cultural heritage and
                the memories associated with familiar flavours passed
                down through generations.
              </p>
            </div>

            <div className="mb-10">
              <h2 className="text-3xl font-serif font-bold text-brown-dark mb-6">
                Our Vision
              </h2>

              <p className="text-lg text-brown-medium leading-relaxed">
                We envision MADHU वन as a brand that honours its roots,
                values traditional sweetness and brings a cherished part
                of Indian heritage closer to modern homes.
              </p>
            </div>

            <div className="bg-cream-light rounded-2xl p-8 md:p-10 text-center">
              <p className="text-xl md:text-2xl font-serif text-brown-dark leading-relaxed">
                From the heart of Baldev, Mathura, we carry forward a
                simple belief: traditions are worth preserving, and
                their sweetness deserves to be shared.
              </p>

              <div className="w-16 h-1 bg-gold mx-auto my-6 rounded-full" />

              <h2 className="text-2xl md:text-3xl font-serif font-bold text-brown-dark">
                MADHU वन
              </h2>

              <p className="text-gold font-semibold tracking-wide mt-2">
                A Tradition We Cherish, A Sweetness We Share.
              </p>
            </div>

          </div>
        </Container>
      </Section>

      {/* CTA Section */}
      <Section background="white" className="py-16">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-serif font-bold text-brown-dark mb-6">
              Be Part of Our Story
            </h2>

            <p className="text-xl text-brown-medium mb-8">
              Discover the traditional sweetness of Dhaga Mishri
              and bring a little piece of Mathura's heritage into your home.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop">
                <Button variant="primary" size="lg">
                  Shop MADHU वन
                </Button>
              </Link>

              <Link to="/contact">
                <Button variant="outline" size="lg">
                  Get in Touch
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
