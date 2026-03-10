"use client";

import useDebounce from "@/app/hooks/useDebounce";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const Search = () => {
  const searchParams = useSearchParams();
  const { replace } = useRouter();

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  const doSearch = useDebounce((term) => {
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set("search", term);
    } else {
      params.delete("search");
    }
    replace(`/?${params.toString()}`);
  }, 500);

  const handleChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    doSearch(value);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    doSearch(searchTerm);
  };

  // Function to focus the input when clicking on the container
  const focusInput = (e) => {
    e.currentTarget.querySelector("input").focus();
  };

  return (
    <>
      <div
        className="flex col-span-2 row-start-2 items-center px-2 border-0 shadow-sm transition-all duration-200 md:border hover:shadow-md rounded-full mt-4  md:mt-0 hover:scale-[1.01] cursor-text"
        onClick={focusInput} // Focus the input on container click
      >
        <div className="grid flex-grow gap-4 py-2 divide-x md:grid-cols-3 lg:grid-cols-7 md:px-2 ">
          <input
            onChange={handleChange}
            value={searchTerm}
            type="text"
            placeholder="Where to?"
            className="px-3 bg-transparent focus:outline-none lg:col-span-3 placeholder:text-sm"
          />
        </div>

        <button
          onClick={handleSearch}
          type="submit"
          className="grid place-items-center w-9 h-9 text-sm text-center rounded-full transition-all bg-primary hover:brightness-90 shrink-0  relative -right-1"
        >
          <FontAwesomeIcon className="text-white" icon={faSearch} />
        </button>
      </div>
    </>
  );
};

export default Search;
