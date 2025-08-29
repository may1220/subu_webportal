import React from 'react';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, CopyIconButton, LoadingButton, LocationSelector, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader } from '../../components';
import CreateOfficeDialog from './CreateOffice';
import { useOffice } from '../../features/offices';
import EditOfficeDialog from './EditOffice';
import { useNavigate } from 'react-router';
import { useUser } from '../../features';


const OfficeListPage = () => {
      const { hasPermission } = useUser();
      const navigate = useNavigate();

      const {
            offices,
            isLoading,
            isError,
            errorMsg,
            currentPage,
            rowsPerPage,
            totalRows,
            searchTerm,
            regionIdFilter,
            fetchOfficeList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeRegionIdFilter
      } = useOffice();

      const [isCreateDialogOpen, setCreateDialogOpen] = React.useState(false);
      const [isEditDialogOpen, setEditDialogOpen] = React.useState(false);
      const [selected, setSelected] = React.useState('');
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      const editOffice = (val) => {
            if (!hasPermission('editOffice')) return;

            setSelected(val);
            setEditDialogOpen(true);
      }
      const columns = [
            { id: 'id', label: 'ID', minWidth: 100 },
            { id: 'region_mm', label: 'Region Name', minWidth: 100 },
            { id: 'office_code', label: 'Office Code', minWidth: 100 },
            { id: 'mm_name', label: 'Office Name(MM)', minWidth: 100 },
            { id: 'en_name', label: 'Office Name(EN)', minWidth: 100 },
            { id: 'location', label: 'Office Location', minWidth: 100 },
            { id: 'cs_phone_no', label: 'CS Phone No', minWidth: 100 }
      ];
      hasPermission('editOffice') && columns.push({
            id: 'actions', label: 'Action', minWidth: 50, align: 'right', actions: [
                  { tootlTip: 'edit', onActionClick: (val) => editOffice(val), icon: "edit" }
            ]
      });

      const createData = (offices) => {
            return offices.map((office) => ({
                  ...office,
                  id: <CopyIconButton id={office._id} />
            }))
      }

      const handleLocationSelected = (location) => {
            changeRegionIdFilter(location.region?.id ?? '');
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function handleOnRowClick(row) {
            if (!hasPermission('viewOfficeDetail')) return;
            console.log(row);
            const stateData = {
                  is_head: row.is_head ? row.is_head : false,
                  location: row.location,
                  mm_name: row.mm_name,
                  name: row.name,
                  office_code: row.office_code,
                  region_id: row.region_id,
                  region_mm: row.region_mm,
                  updated_at: row.updated_at,
                  _id: row._id
            };  // Pass only serializable data

            navigate(row._id, { state: { name: stateData.mm_name, data: stateData } });
      }

      React.useEffect(() => {
            fetchOfficeList();
      }, [currentPage, searchTerm, regionIdFilter, rowsPerPage, refreshFlag]);

      React.useEffect(() => {
            changeCurrentPage(0);
      }, []);

      return (
            hasPermission('viewOfficeList') &&
            <>
                  <CreateOfficeDialog open={isCreateDialogOpen} onClose={() => setCreateDialogOpen(false)} />
                  <EditOfficeDialog open={isEditDialogOpen} selected={selected} onClose={() => setEditDialogOpen(false)} />
                  <SessionBox title={'Office List'} >

                        <SessionBoxHeader>
                              {/* TOOL BAR */}
                              <SearchBox
                                    placeholder='Search by name, code'
                                    sx={{ width: 300, mr: 2 }}
                                    changedSearchTerm={changeSearchTerm} />
                              <LocationSelector
                                    selectedlocation={(val) => handleLocationSelected(val)}
                                    option={1} />
                              <Box sx={{ flexGrow: 1 }} />
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={() => setCreateDialogOpen(true)}
                                    loadingIconSize={20}
                                    action="createOffice"
                              />
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              {/* TABLE */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMsg}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={createData(offices)}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleChangePage={changeCurrentPage}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                                    handleOnRowClick={handleOnRowClick} />
                        </SessionBoxContent>

                  </SessionBox>
            </>
      )
}

export default OfficeListPage;