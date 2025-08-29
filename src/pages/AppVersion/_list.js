import React from "react";
import { BasicTable, SessionBox, SessionBoxContent, StyledIconButton } from "../../components";
import { useAppVersion, useUser } from "../../features";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import dayjs from "dayjs";
import AppVersionAction from "./_actionDialog";
import EditIcon from '@mui/icons-material/Edit';
import { Link, Typography } from "@mui/material";

const columns = [
      { id: 'app_name', label: 'App Name', minWidth: 100 },
      { id: 'os_type', label: 'Operating System', minWidth: 100 },
      { id: 'version_name', label: 'Version', minWidth: 100 },
      { id: 'build_number', label: 'Build Number', minWidth: 100 },
      { id: 'force_update', label: 'Force Update', minWidth: 100 },
      { id: 'direct_download_link_shorten', label: 'Download Link (Direct)', minWidth: 100 },
      { id: 'store_download_link_shorten', label: 'Download Link (Store)', minWidth: 100 },
      { id: 'updated_at', label: 'Updated At', minWidth: 100 },
      { id: 'action', label: 'Action', minWidth: 100 }
];

const AppVersionPage = () => {
      const { hasPermission } = useUser();
      const {
            appVersions,
            isError,
            isLoading,
            errorMessage,
            fetchAppVersionList
      } = useAppVersion();

      const createData = (versions) => {
            return versions.map(item => ({
                  ...item,
                  force_update: item.is_force_update ? <CheckCircleIcon sx={{ color: (theme) => theme.palette.success.main }} /> : <CheckCircleOutlineIcon sx={{ color: "rgba(0, 0, 0, 0.2)" }} />,
                  updated_at: dayjs(item.updated_at).format('hh:mm:ss A'),
                  direct_download_link: item.download_link.direct || 'N/A',
                  store_download_link: item.download_link.store || 'N/A',
                  // link tag 
                  direct_download_link_shorten: (<Hyperlink link={item?.download_link?.direct}/>),
                  store_download_link_shorten: (<Hyperlink link={item.download_link.store}/>),
                  action: (hasPermission('editAppVersion') && <>
                        <StyledIconButton onClick={(e) => { e.stopPropagation(); openActionDialog('edit', item) }} label="Edit">
                              <EditIcon sx={{ paddig: '10px' }} />
                        </StyledIconButton>
                  </>)
            }))
      }

      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const [actionDialog, setActionDialog] = React.useState({ isOpen: false, versionInfo: null, mode: 'view' });

      const closeActionDialog = () => {
            setActionDialog(() => ({ isOpen: false, versionInfo: null, mode: 'view' }));
      }

      const openActionDialog = (mode, row) => {
            setActionDialog(() => ({
                  isOpen: true, versionInfo: {
                        ...row, direct_download_link: row.download_link.direct || 'N/A',
                        store_download_link: row.download_link.store || 'N/A',
                  }, mode
            }));
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      React.useEffect(() => {
            fetchAppVersionList();
      }, [refreshFlag]);

      return (
            hasPermission('viewAppVersionList') && 
            <SessionBox>
                  <AppVersionAction
                        isOpen={actionDialog.isOpen}
                        handleClose={closeActionDialog}
                        versionInfo={actionDialog.versionInfo}
                        mode={actionDialog.mode} />

                  {/* Table */}
                  <SessionBoxContent>
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMessage}
                              columnsConfig={columns}
                              onError={() => handleOnError()}
                              rowData={createData(appVersions)}
                              rowsPerPage={10}
                              page={0}
                              totalRow={appVersions.length}
                              handleChangePage={() => { }}
                              handleChangeRowsPerPage={() => { }}
                              handleOnRowClick={(row) => { openActionDialog('view', row)}} />
                  </SessionBoxContent>
            </SessionBox>
      )
}

const Hyperlink = ({link}) => {
      return (
            <>
                  {
                        link ? <Link component={"a"} color={"#0000ff"} target="_blank" href={link} onClick={(e) => e.stopPropagation()}>link</Link> : <Typography>n/a</Typography>
                  }      
            </>
      )
}

export default AppVersionPage;