import React, { useEffect, useState } from 'react';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, CopyIconButton, LocationSelector, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader} from '../../components';
import { useTownship } from '../../features/township';
import TownshipDetail from './_detail';
import { useUser } from '../../features';


const columns = [
      { id: 'id', label: 'ID', minWidth: 100 },
      { id: 'mimu_code', label: 'MIMU Code', minWidth: 100 },
      { id: 'region_mm', label: 'Region Name', minWidth: 100 },
      { id: 'mm_name', label: 'Township Name(MM)', minWidth: 100 },
      { id: 'en_name', label: 'Township Name(EN)', minWidth: 100 }
];

const createData = (townships) => {
      return townships.map((township) => ({
            ...township,
            id : <CopyIconButton id={township._id}/>
      }))
}

const detailDialogDataSchema = {
      code: "",
      mimu_code: "",
      en_name: "",
      mm_name: "",
      region_id: null,
}

const TownshipList = () => {
      const { hasPermission } = useUser();
      const [dialogProps, setDialogProps] = useState({ isOpen: false, mode: 'view', data: detailDialogDataSchema });
      const {
            townships,
            isLoading,
            isError,
            errorMsg,
            currentPage,
            rowsPerPage,
            totalRows,
            searchTerm,
            regionIdFilter,
            fetchTownshipList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeRegionIdFilter
      } = useTownship();

      const handleLocationSelected = (location) => {
            changeRegionIdFilter(location.region?.id ?? '');
      }

      function handleOnRowClick(data) {
            let mode = data?.isEditable ? 'edit' : 'view';
            if (!hasPermission('editTownship')) return;
            setDialogProps({ data: data, isOpen: true, mode })
      }

      useEffect(() => {
            fetchTownshipList();
      }, [currentPage, searchTerm, rowsPerPage,regionIdFilter]);

      useEffect(() => {
            changeCurrentPage(0);
      }, []);


      return (
            hasPermission('viewTownshipList') &&
            <>
                  <TownshipDetail dialogProps={dialogProps} handleClose={() => setDialogProps({ data: [], isOpen: false, mode: 'view' })}  /> 

                  <SessionBox >

                        {/* TOOL BAR */}
                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <SearchBox
                                          placeholder='Search by name, mimui code'
                                          sx={{ width: 300 }}
                                          changedSearchTerm={changeSearchTerm}
                                    />
                                    <LocationSelector
                                          selectedlocation={(val) => handleLocationSelected(val)}
                                          option={1}
                                    />
                              </Box>
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              {/* TABLE */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMsg}
                                    onError={() => changeSearchTerm({
                                          key: searchTerm.key ? searchTerm.key : '',
                                          region: searchTerm.region ? searchTerm.region : '',
                                    })}
                                    columnsConfig={columns}
                                    rowData={createData(townships)}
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

export default TownshipList;
