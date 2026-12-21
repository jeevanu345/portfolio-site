import { Anchor } from './CustomHtml';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useRouter } from 'next/router';

export default function Education() {
  const clientRouter = useRouter();
  return (
    <section
      id="education"
      data-reveal
      className="mt-20 sm:mt-32 mx-auto w-full sm:w-[600px] md:w-[700px] lg:w-[800px] xl:w-[1000px] 2xl:w-[1200px] max-w-full px-4"
    >
      <div className="flex flex-wrap justify-between gap-3 mb-6 items-center">
        <h2 className="text-4xl sm:text-5xl font-medium">Education</h2>
        <Button variant="outline" onClick={() => clientRouter.push('/resume')}>
          View Resume
        </Button>
      </div>
      <Separator className="my-4" />

      <div className="flex justify-between flex-col lg:flex-row">
        <div className="text-4xl xl:text-5xl mb-6 lg:mb-0 flex items-center justify-center Arialic_Hollow text-muted-foreground font-light">
          Aug '22 - Jun '26
        </div>
        <div className="flex flex-col justify-between sm:w-[500px]">
          <div className="text-muted-foreground font-light">
            B.E. in Information Science & Engineering
          </div>
          <div className="text-lg sm:text-xl">
            <Anchor
              className="!whitespace-normal"
              href="https://www.google.com/search?q=bms+college+of+engineering+bengaluru"
              rel="noopener noreferrer"
            >
              B.M.S College of Engineering, VTU
            </Anchor>{' '}
            — Bengaluru
          </div>
          <div className="text-light text-muted-foreground mt-2 space-y-1">
            <p>
              <span className="font-medium text-foreground">
                Expected Graduation:
              </span>{' '}
              July 2026
            </p>
            <p>
              <span className="font-medium text-foreground">
                Relevant Coursework:
              </span>{' '}
              Data Structures & Algorithms, OOPs, DBMS, Operating Systems,
              Networks, Software Engineering, Machine Learning
            </p>
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* 12th & 10th Grade */}
      <div className="flex justify-between flex-col lg:flex-row">
        <div className="text-4xl xl:text-5xl mb-6 lg:mb-0 flex items-center justify-center Arialic_Hollow text-muted-foreground font-light">
          School
        </div>
        <div className="flex flex-col justify-between sm:w-[500px]">
          <div className="text-light text-muted-foreground space-y-2">
            <p>
              <span className="font-medium text-foreground">12th Grade</span>{' '}
              (Karnataka State Board){' '}
              <span className="text-muted-foreground">
                | Apr 2021 – Jun 2022
              </span>
            </p>
            <p>
              <span className="font-medium text-foreground">10th Grade</span>{' '}
              (CBSE Board){' '}
              <span className="text-muted-foreground">| 2019 – 2020</span>
            </p>
          </div>
        </div>
      </div>
      <Separator className="my-4" />

      {/* Research Papers */}
      <div className="flex justify-between flex-col lg:flex-row">
        <div className="text-4xl xl:text-5xl mb-6 lg:mb-0 flex items-center justify-center Arialic_Hollow text-muted-foreground font-light">
          Apr '25
        </div>
        <div className="flex flex-col justify-between sm:w-[500px]">
          <div className="text-muted-foreground font-light">Research Paper</div>
          <div className="text-lg sm:text-xl">
            TapCart: NFC-Based Payment Interface
          </div>
          <div className="text-light text-muted-foreground mt-2">
            Proposed secure NFC-based merchant payment architecture for
            contactless transactions without extra hardware.
          </div>
        </div>
      </div>
    </section>
  );
}
