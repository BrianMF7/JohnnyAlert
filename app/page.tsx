//This page is the desktop campus map screen

import Mapboxspot from "./mapboxspot";

type  onereport = {
  title: string;
  place: string;
  when: string;
  status: string;
  statuscolor: string;
  iconbg: string;
  iconfile: string;
  showarrow: boolean;
};

//Mock data for now
const  reportlist: onereport[] = [
  {
    title: "Slippery walkway",
    place: "D’Angelo Center",
    when: "5 min ago  •  Community report",
    status: "Use caution",
    statuscolor: "text-[#86500c]",
         iconbg: "bg-[#fff3db]",
    iconfile: "/icons/alert.svg",
    showarrow: true,
         },
  {
    title: "Bicycle reported missing",
    place: "St. Augustine Hall",
    when: "18 min ago  •  Community report",
    status: "Unverified",
      statuscolor: "text-[#86500c]",
          iconbg: "bg-[#fff3db]",
    iconfile: "/icons/alert.svg",
    showarrow: false,
        },
        {
    title: "Path light not working",
    place: "St. Albert Hall",
    when: "34 min ago  •  Community report",
          status: "Maintenance",
    statuscolor: "text-[#c92338]",
    iconbg: "bg-[#fff0f2]",
    iconfile: "/icons/wrenchpin.svg",
    showarrow: false,
      },
];

function ReportCard(props: { item: onereport }) {
  const  item = props.item;

  return (
    <button
      type="button"
      className="flex  w-full  items-start  gap-[12px]  rounded-[16px]  border  border-[#e1e7e3]  bg-white  px-[13px]  py-[13px]  text-left"
    >
      <span className={"flex  h-[40px]  w-[40px]  shrink-0  items-center  justify-center  rounded-[12px]  " + item.iconbg}>
        <img src={item.iconfile} alt="" width={24} height={24} />
      </span>

      <span className="min-w-0  flex-1">
        <span className="block  text-[15px]  font-semibold  leading-[21px]  text-[#172823]">
          {item.title}
                  </span>
                <span className="mt-[4px]  block  text-[13px]  leading-[18px]  text-[#65736d]">
          {item.place}
        </span>
        <span className="mt-[5px]  block  text-[11px]  leading-[15px]  text-[#65736d]">
          {item.when}
                </span>
        <span className={"mt-[5px]  block  text-[11px]  font-medium  leading-[15px]  " + item.statuscolor}>
          {item.status}
        </span>
                </span>

      {item.showarrow ? (
        <img src="/icons/chevron.svg" alt="" width={18} height={18} className="mt-[4px]" />
      ) : null}
    </button>
  );
    }

export default function Home() {
  return (
    <main className="flex  min-h-screen  min-w-[1440px]  flex-col  bg-white">
      {/*Top bar */}
      <header className="flex  h-[88px]  items-center  border-b  border-[#e1e7e3]  px-[28px]">
        <div className="flex  h-[40px]  w-[40px]  items-center  justify-center  rounded-[12px]  bg-[#c92338]">
          <img src="/icons/shield.svg" alt="" width={24} height={24} />
        </div>

        <div className="ml-[14px]">
          <p className="text-[20px]  font-bold  leading-[29px]  text-[#172823]">Campus watch</p>
          <p className="text-[10px]  font-semibold  leading-[15px]  tracking-[0.02em]  text-[#65736d]">
            ST. JOHN’S UNIVERSITY
          </p>
        </div>

        <div className="ml-[120px]  flex  h-[28px]  w-[180px]  items-center  justify-between  rounded-[8px]  bg-[#f5f7f5]  px-[10px]">
          <span className="text-[12px]  font-medium  text-[#172823]">Queens campus</span>
          <img src="/icons/pin.svg" alt="" width={16} height={16} />
        </div>

        <div className="ml-[18px]  flex  h-[28px]  items-center  rounded-[8px]  bg-[#fff3db]  px-[10px]">
          <span className="text-[12px]  font-medium  text-[#86500c]">Demo data</span>
        </div>

        <a href="tel:911" className="ml-auto  flex  h-[44px]  items-center  gap-[10px]  px-[12px]">
          <img src="/icons/phone.svg" alt="" width={20} height={20} />
          <span className="text-[13px]  font-medium  text-[#65736d]">Emergency? Call 911</span>
        </a>

        {/* Button doesn't go anywhere yet */}
        <button
          type="button"
          className="ml-[16px]  h-[48px]  w-[180px]  rounded-[14px]  bg-[#c92338]  text-[15px]  font-semibold  text-white"
        >
          Report an issue
        </button>
      </header>

      <div className="flex  min-h-0  flex-1">
        {/* Menu on the left */}
        <nav className="flex  w-[80px]  flex-col  items-center  border-r  border-[#e1e7e3]  py-[28px]">
          <div className="flex  h-[64px]  w-[48px]  flex-col  items-center  justify-center  rounded-[12px]  bg-[#fff0f2]">
            <img src="/icons/map.svg" alt="" width={24} height={24} />
            <span className="mt-[4px]  text-[11px]  font-medium  text-[#c92338]">Map</span>
          </div>

          <button type="button" className="mt-[20px]  flex  h-[64px]  w-[48px]  flex-col  items-center  justify-center  rounded-[12px]">
            <img src="/icons/plus.svg" alt="" width={24} height={24} />
            <span className="mt-[4px]  text-[11px]  font-medium  text-[#65736d]">Report</span>
          </button>

          <a
            href="https://www.stjohns.edu/my-st-johns/public-safety"
            target="_blank"
            rel="noreferrer"
            className="mt-auto  flex  h-[64px]  w-[48px]  flex-col  items-center  justify-center  rounded-[12px]  bg-[#f5f7f5]"
          >
            <img src="/icons/shieldgray.svg" alt="" width={24} height={24} />
            <span className="mt-[4px]  text-[11px]  font-medium  text-[#65736d]">Safety</span>
          </a>
        </nav>

        {/*List of reports */}
        <section className="flex  w-[400px]  flex-col  gap-[20px]  border-r  border-[#e1e7e3]  p-[28px]">
          <div>
            <h1 className="text-[28px]  font-bold  leading-[41px]  text-[#172823]">
              What’s happening
              <br />
              on campus?
            </h1>
            <p className="mt-[4px]  text-[13px]  leading-[19px]  text-[#65736d]">
              Stay aware. Look out for each other.
            </p>
          </div>

          <div className="flex  items-center  justify-between">
            <h2 className="text-[17px]  font-semibold  text-[#172823]">Recent reports</h2>
            <span className="text-[12px]  font-medium  text-[#65736d]">3 reports</span>
          </div>

          <div className="flex  flex-col  gap-[12px]">
            {reportlist.map(function (item) {
              return <ReportCard key={item.title} item={item} />;
            })}
          </div>

          <div className="flex  gap-[12px]  rounded-[12px]  bg-[#f5f7f5]  px-[14px]  py-[14px]">
            <img src="/icons/shieldnote.svg" alt="" width={20} height={20} className="mt-[1px]" />
            <p className="text-[13px]  leading-[19px]  text-[#65736d]">
              Community reports are not verified emergency alerts.
            </p>
          </div>

          <button
            type="button"
            className="h-[52px]  w-full  rounded-[14px]  bg-[#c92338]  text-[15px]  font-semibold  text-white"
          >
            Report an issue
          </button>

          <p className="text-[11px]  leading-[16px]  text-[#65736d]">
            Mock reports for demonstration only.
          </p>
        </section>

        {/*Mapbox 3d map, cards sit on top */}
        <section className="relative  min-h-[872px]  flex-1  overflow-hidden  bg-[#ecf1eb]">
          <div className="absolute  inset-0">
            <Mapboxspot />
          </div>

          <div className="pointer-events-none  absolute  left-[24px]  top-[24px]  z-10  h-[68px]  w-[292px]  rounded-[14px]  bg-white  px-[16px]  py-[11px]">
            <p className="text-[18px]  font-semibold  leading-[26px]  text-[#172823]">St. John’s University</p>
            <p className="text-[12px]  leading-[17px]  text-[#65736d]">Queens, New York</p>
          </div>

          <div className="pointer-events-none  absolute  right-[24px]  top-[24px]  z-10  flex  h-[64px]  w-[48px]  flex-col  items-center  rounded-[14px]  bg-white  pt-[7px]">
            <span className="text-[13px]  font-bold  leading-[19px]">N</span>
            <img src="/icons/northarrow.svg" alt="" width={20} height={20} />
          </div>

          <div className="pointer-events-none  absolute  bottom-[62px]  left-[24px]  z-10  h-[80px]  w-[264px]  rounded-[14px]  bg-white  px-[16px]  py-[11px]">
            <div className="flex  items-center  gap-[10px]">
              <span className="h-[10px]  w-[10px]  rounded-full  bg-[#86500c]" />
              <span className="text-[12px]  font-medium">Community report</span>
            </div>
            <div className="mt-[16px]  flex  items-center  gap-[10px]">
              <span className="h-[10px]  w-[10px]  rounded-full  bg-[#2868c6]" />
              <span className="text-[12px]  font-medium">Demo location</span>
            </div>
          </div>

          <p className="pointer-events-none  absolute  bottom-[18px]  left-[24px]  z-10  text-[11px]  text-[#65736d]">
            Simplified campus map • Not for navigation
          </p>
          <p className="pointer-events-none  absolute  bottom-[18px]  right-[24px]  z-10  text-[10px]  text-[#65736d]">
            Based on St. John’s University campus map
          </p>
        </section>
      </div>
    </main>
  );
}
