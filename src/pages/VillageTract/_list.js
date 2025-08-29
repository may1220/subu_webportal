import React, { useEffect, useState } from "react";
import { Box } from "@mui/system";
import { BasicTable, CopyIconButton, LocationSelector, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader } from "../../components";
import { useUser, useVillageTract } from "../../features";
import VillageTractDetail from './_detail';

const columns = [
      { id: 'id', label: 'ID', minWidth: 100 },
      { id: 'mimu_code', label: 'MIMU Code', minWidth: 100 },
      { id: 'mm_name', label: 'Name (MM)', minWidth: 100 },
      { id: 'en_name', label: 'Name (EN)', minWidth: 100 },
      { id: 'township_name', label: 'Township', minWidth: 100 },
      { id: 'region_name', label: 'Region', minWidth: 100 },
];

function createData(village_tract) {
      return ({
            region_name: village_tract?.region_name ?? '-',
            township_name: village_tract?.township_name ?? '-',
            id : <CopyIconButton id={village_tract._id}/>,
            ...village_tract
      });
}

const detailDialogDataSchema = {
      code: "",
      mimu_code: "",
      en_name: "",
      mm_name: "",
      region_id: null,
}

const VillageTractList = () => {
      const { hasPermission } = useUser();
      
      const {
            villageTracts,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            searchTerm,
            regionCodeFilter,
            townshipCodeFilter,
            isError,
            errorMessage,
            fetchVillageTractList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeRegionCodeFilter,
            changeTownshipCodeFilter
      } = useVillageTract();

      const [refreshFlag, setRefreshFlag] = useState(false);
      const handleLocationSelected = (location) => {
            changeRegionCodeFilter(location.region?.id ?? '');
            changeTownshipCodeFilter(location.township?.id ?? '');
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function handleOnRowClick(data) {
            let mode = data?.isEditable ? 'edit' : 'view';
            if (!hasPermission('editVillageTract')) return;
            setDialogProps({ data: data, isOpen: true, mode })
      }

      const [dialogProps, setDialogProps] = useState({ isOpen: false, mode: 'view', data: detailDialogDataSchema });
    
      useEffect(() => {
            fetchVillageTractList();
      }, [currentPage, rowsPerPage, searchTerm, regionCodeFilter, townshipCodeFilter, refreshFlag]);

      useEffect(() => {
            changeCurrentPage(0);
      }, []);

      return (
            hasPermission('viewVillageTractList') &&
            <>
                  
                  <VillageTractDetail dialogProps={dialogProps} handleClose={() => setDialogProps({ data: [], isOpen: false, mode: 'view' })}  />
                 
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
                                          option={2}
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
                                    rowData={villageTracts.map(vt => createData(vt))}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleChangePage={changeCurrentPage}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                                    handleOnRowClick={handleOnRowClick}
                              />
                        </SessionBoxContent>
                  </SessionBox>
            </>
      )
}

export default VillageTractList;