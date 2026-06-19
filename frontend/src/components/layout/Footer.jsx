export default function Footer() {
  return (
    <footer className="relative mt-auto flex h-fit min-h-[60px] w-full items-center bg-[#2d333f] px-6 py-2 text-gray-200 sm:h-[60px]">
      <div className="mx-auto text-center text-sm">
        <h1 className="inline">React Doctor Appointment Demo.</h1> This demo is
        based on DHTMLX{' '}
        <a
          href="https://dhtmlx.com/docs/products/dhtmlxScheduler/"
          className="text-sky-400 hover:underline"
        >
          Scheduler
        </a>{' '}
        and{' '}
        <a
          href="https://dhtmlx.com/docs/products/dhtmlxBooking/"
          className="text-sky-400 hover:underline"
        >
          Booking
        </a>{' '}
        widgets.
      </div>

      <a
        href="https://dhtmlx.com/docs/demo/doctor-appointment-react/"
        target="_blank"
        rel="noreferrer"
        className="right-6 whitespace-nowrap rounded-full bg-sky-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 active:bg-sky-800 md:absolute"
      >
        Download Demo
      </a>
    </footer>
  );
}
