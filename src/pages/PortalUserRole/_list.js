import React from 'react';
//import { Box } from '@mui/system';
//import { Button } from "@mui/material";
// LOCAL
import { BasicTable, SessionBox, SessionBoxContent } from '../../components';
import { useRoles } from '../../features/portalUserRoles';
import RoleDetailDialog from './_detail';
import { useUser } from '../../features';


const columns = [
      { id: 'name', label: 'Role Name', minWidth: 170 },
      { id: 'created_by', label: 'Created by', minWidth: 170 },
      { id: 'updated_by', label: 'Updated By', minWidth: 170 },
];

const RoleList = () => {
      const { hasPermission } = useUser();
      const {
            portalUserRoles,
            isError,
            errorMsg,
            currentPage,
            rowsPerPage,
            totalRows,
            fetchRolesList,
            changeCurrentPage,
            changeRowsPerPage
      } = useRoles();

      const [dialogProps, setDialogProps] = React.useState({ isOpen: false, mode: 'edit', data: [] });
      const [ refreshFlag, setRefreshFlag ] = React.useState(false);

      const handleOnRowClick = (val) => {
            setDialogProps({ isOpen: true, mode: 'edit', data: val }); // set mode base on schema
      };

      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }

      React.useEffect(() => {
            fetchRolesList();
      }, [currentPage, rowsPerPage, refreshFlag]);

      return (
            hasPermission('viewRoleList') && 
            <>
                  <RoleDetailDialog dialogProps={dialogProps} onClose={() => setDialogProps({ isOpen: false, mode: 'create', data: [] })} />

                  <SessionBox>

                        {/* <SessionBoxHeader>
                              <Box sx={{ flexGrow: 1 }} />
                              <Button variant="contained" color="primary" onClick={() => setDialogProps({ isOpen: true, mode: 'create' })}>Create</Button>
                        </SessionBoxHeader> */}

                        <SessionBoxContent>
                              <BasicTable
                                    isError={isError}
                                    errorMsg={errorMsg}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={portalUserRoles}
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

export default RoleList;
