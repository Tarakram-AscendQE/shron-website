import { Band } from "@/components/common/Band";
import { BookCover } from "@/components/common/BookCover";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { Container, Stack } from "@/components/common/Layout";
import { Lead, Muted } from "@/components/common/Text";
import { BookFeature } from "@/components/sections/BookFeature";
import { CtaBand } from "@/components/sections/CtaBand";
import { INTEREST, joinPath, ROUTES } from "@/constants/routes";
import { BOOK_ORDER, BOOKS } from "@/content/books";

export default function BooksPage() {
  return (
    <>
      <Hero tone="orange" variant="solo">
        <Eyebrow>Books</Eyebrow>
        <h1>Three books: on value, on trust, and on proof.</h1>
        <Lead wide>One for founders. One for boards and executives. One for the people who test AI systems.</Lead>
      </Hero>

      <Band tone="white">
        <Container>
          {BOOK_ORDER.map((id, index) => {
            const book = BOOKS[id];
            return (
              <BookFeature
                key={id}
                as="article"
                id={id}
                cover={<BookCover id={id} />}
                reveal
                className={index > 0 ? "mt-[clamp(48px,7vw,96px)]" : undefined}
              >
                <Stack>
                  <h2>{book.title}</h2>
                  <Muted className="text-h3">{book.subtitle}</Muted>
                  <p className="max-w-[60ch]">{book.blurb}</p>
                  <Muted className="text-[0.92rem] font-medium tracking-[0.02em]">{book.meta}</Muted>
                  <ButtonRow>
                    {book.links.map((link, linkIndex) => (
                      <ButtonLink
                        key={link.href}
                        variant={linkIndex === 0 ? "ink" : "ghost"}
                        href={link.href}
                        rel="noopener"
                        arrow={linkIndex === 0}
                      >
                        {link.label}
                      </ButtonLink>
                    ))}
                  </ButtonRow>
                </Stack>
              </BookFeature>
            );
          })}
        </Container>
      </Band>

      <CtaBand
        title="From the page to practice."
        text="The programs take these ideas into your own work, alongside others doing the same."
        primary={{ href: ROUTES.programs, label: "See the programs" }}
        secondary={{ href: joinPath(INTEREST.speaking), label: "Invite me to speak" }}
      />
    </>
  );
}
