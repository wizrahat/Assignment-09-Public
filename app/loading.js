export const metadata = {
  title: "Loading...",
  description: "Loading...",
};

export default function loading() {
  return (
    <div className="w-full h-[102vh] flex justify-center items-center">
      <div className="w-10 h-10 border-4 border-t-primary border-gray-300 rounded-full animate-spin "></div>
    </div>
  );
}
