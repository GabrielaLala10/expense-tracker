import { getCoreRowModel, useReactTable, flexRender } from "@tanstack/react-table";
import React, { useEffect } from "react";

const Loader = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-white/20 rounded-full"></div>
        <div className="absolute top-0 left-0 w-full h-full border-4 border-transparent border-t-white rounded-full animate-spin"></div>
      </div>
    </div>
  );
};

const EmptyTable = ({ icon, title, description }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {icon && <div className="mb-4 text-white/30">{typeof icon === "string" ? <div className="text-6xl">{icon}</div> : icon}</div>}
      {title && <h3 className="text-xl font-semibold text-white/80 mb-2">{title}</h3>}
      {description && <p className="text-sm text-white/60 max-w-md text-center">{description}</p>}
    </div>
  );
};

const Datatable = ({ data, columns, getData, isLoading = false, filterDeps = [], additionalClasses = "", emptyIcon, emptyTitle, emptyDescription }) => {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  useEffect(() => {
    if (getData) {
      getData();
    }
  }, [...filterDeps]);

  const hasData = !isLoading && table.getRowModel().rows.length > 0;
  const isEmpty = !isLoading && table.getRowModel().rows.length === 0;

  return (
    <>
      <div className="w-full">
        {hasData && (
          <>
            <div className="hidden md:block border rounded-xl overflow-hidden shadow-xl backdrop-blur-xl bg-black/20 border-white/10">
              <table className="w-full">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id} className="border-b bg-black/20 border-white/10 backdrop-blur-md">
                      {headerGroup.headers.map((header) => (
                        <th key={header.id} className="px-4 py-3 text-left text-xs font-medium text-white/70">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row, index) => (
                    <tr key={row.id} className={`transition-all duration-200 cursor-pointer ${index % 2 === 0 ? "bg-white/[0.02] " : "bg-transparent"}`}>
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3 text-sm text-white border-b border-white/10">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="block md:hidden space-y-2">
              {table.getRowModel().rows.map((row) => (
                <div key={row.id} className="border rounded-xl overflow-hidden shadow-lg bg-black/20 border-white/10 backdrop-blur-xl">
                  <div className="flex flex-row justify-between bg-black/30 px-3 py-2">
                    {row.getVisibleCells().map((cell) => (
                      <div key={cell.id} className="py-1">
                        <div className="text-white text-left">{flexRender(cell.column.columnDef.cell, cell.getContext())}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {isLoading && (
          <div className="min-w-full flex justify-center py-12">
            <Loader />
          </div>
        )}

        {isEmpty && (
          <div className="text-center">
            <EmptyTable icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
          </div>
        )}
      </div>
    </>
  );
};

export default Datatable;
