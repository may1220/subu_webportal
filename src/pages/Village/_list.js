import React, { useEffect, useState } from "react";
import { Box } from "@mui/system";
import { BasicTable, CopyIconButton, LocationSelector, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader } from "../../components";
import { useUser, useVillage } from "../../features";

const columns = [
      { id: 'id', label: 'ID', minWidth: 100 },
      { id: 'mimu_code', label: 'MIMU Code', minWidth: 100 },
      { id: 'mm_name', label: 'Name (MM)', minWidth: 100 },
      { id: 'en_name', label: 'Name (EN)', minWidth: 100 },
      { id: 'village_track_name', label: 'Village Track', minWidth: 100 },
      { id: 'township_name', label: 'Township', minWidth: 100 },
      { id: 'region_name', label: 'Region', minWidth: 100 },
];

function createData(village) {
      return ({
            region_name: village?.region_name ?? '-',
            township_name: village?.township_name ?? '-',
            village_track_name: village?.villageTract_name ?? '-',
            id: (
                  <CopyIconButton id={village._id}/>
            ),
            ...village
      });
}


const VillageList = () => {
      const { hasPermission } = useUser();
      
      const {
            villages,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            searchTerm,
            regionCodeFilter,
            townshipCodeFilter,
            villageTractCodeFilter,
            isError,
            errorMessage,
            fetchVillageList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeRegionCodeFilter,
            changeTownshipCodeFilter,
            changeVillageTractCodeFilter
      } = useVillage();

      const [refreshFlag, setRefreshFlag] = useState(false);


      const handleLocationSelected = (location) => {
            changeRegionCodeFilter(location.region?.id ?? '');
            changeTownshipCodeFilter(location.township?.id ?? '');
            changeVillageTractCodeFilter(location.villageTract?.id ?? '');
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchVillageList();
      }, [currentPage, rowsPerPage, searchTerm, regionCodeFilter, townshipCodeFilter, villageTractCodeFilter, refreshFlag]);

      useEffect(() => {
            changeCurrentPage(0);
      }, []);

      return (
            hasPermission('viewVillageList') &&
            <>
                  
                  <SessionBox>

                        {/** Top bar */}
                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <SearchBox
                                          placeholder='Search by name, mimu code'
                                          changedSearchTerm={changeSearchTerm}
                                          sx={{ width: 300 }}
                                    />
                                    <LocationSelector
                                          selectedlocation={(val) => handleLocationSelected(val)}
                                          option={3}
                                    />
                              </Box>
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              {/* Table */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={villages.map(vt => createData(vt))}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleChangePage={changeCurrentPage}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                                    // handleOnRowClick={handleOnRowClick}
                                    handleOnRowClick={() => {}}
                              />
                        </SessionBoxContent>
                  </SessionBox>
            </>
      )
}


export default VillageList;