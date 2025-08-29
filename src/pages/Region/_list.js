import React, { useEffect, useState } from "react";
import { Divider, Typography } from "@mui/material";
import { Box } from "@mui/system";
import { 
      BasicTable, SearchBox, SessionBox, 
      SessionBoxHeader, SessionBoxContent, 
      LoadingButton, 
      StyledIconButton,
      CopyIconButton
} from "../../components";
import { useRegion, useUser } from "../../features";
import RegionDetail from "./_detail";
import FileUploader from "../../components/Inputs/FileUploader";
import DownloadIcon from '@mui/icons-material/Download';
import HtmlTooltip from "../../components/Box/HtmlTooltip";
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';


const fileUploadColumns = [
      'mm_name',
      'en_name',
      'mimu_code',
]

const columns = [
      { id: 'id', label: 'ID', minWidth: 100 },
      { id: 'mimu_code', label: 'MIMU Code', minWidth: 100 },
      { id: 'mm_name', label: 'Name (MM)', minWidth: 100 },
      { id: 'en_name', label: 'Name (EN)', minWidth: 100 }
];

const detailDialogDataSchema = {
      code: "",
      en_name: "",
      mm_name: "",
      mimu_code: ""
}

const RegionList = () => {
      const { hasPermission } = useUser();

      const {
            regions,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            isError,
            searchTerm,
            errorMessage,

            fetchRegionList,
            createMultipleRegions,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm
      } = useRegion();
      const [dialogProps, setDialogProps] = useState({ data: detailDialogDataSchema, isOpen: false, mode: 'view' });
      const [refreshFlag, setRefreshFlag] = useState(false);

      const [uploadDialog, setUploadDialog] = useState({
            isOpen: false,
            isSuccess: false,
            isError: false,
            errorMessage: ''
      });

      const createData = (regions) => {
            return regions.map((region) => ({
                  ...region,
                  id : (
                        <CopyIconButton id={region._id}/>
                  )
            }))
      }

      function uploadRegion(file) {
            setUploadDialog(prevState => ({ ...prevState, isSuccess: false, isError: false, errorMessage: '' }))
            createMultipleRegions(file).then(() => {
                  setUploadDialog(prevState => ({ ...prevState, isSuccess: true }));
                  setRefreshFlag(!refreshFlag);
            }).catch(errMsg => {
                  setUploadDialog(prevState => ({
                        ...prevState,
                        isError: true,
                        errorMessage: `<ul>${errMsg?.split("\n").map(str => `<li>${str}</li>`).join('<br/>')}</ul>`
                  }));
            })
      }

      function handleOnRowClick(data) {
            let mode = data.isEditable ? 'edit' : 'view';
            if (!hasPermission('editRegion')) return;
            setDialogProps({ data: data, isOpen: true, mode })
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function handleOnCreateButtonClick() {
            setDialogProps({ data: detailDialogDataSchema, isOpen: true, mode: 'create' })
      }

      useEffect(() => {
            fetchRegionList();
      }, [currentPage, searchTerm, rowsPerPage, refreshFlag]);

      useEffect(() => {
            changeCurrentPage(0);
      }, []);

      return (
            hasPermission('viewRegionList') &&
            <>
                  {dialogProps.isOpen && 
                  <RegionDetail 
                        dialogProps={dialogProps} 
                        handleClose={() => setDialogProps({ data: [], isOpen: false, mode: 'view' })} 
                  />}

                  <FileUploader
                        isOpen={uploadDialog.isOpen}
                        onClose={() => setUploadDialog(prevState => ({ ...prevState, isOpen: false, isError: false, isSuccess: false, errorMessage: '' }))}
                        maxFileSizeLimit={2}
                        accept={[".xlsx"]}
                        isError={uploadDialog.isError}
                        errorMessage={uploadDialog.errorMessage}
                        isSuccess={uploadDialog.isSuccess}
                        title="Upload Regions"
                        onUpload={uploadRegion}
                        helpTooltip={<>
                              <UploadHelpTooltip />
                              <DownloadTemplateTooltip />
                        </>}
                  />

                  <SessionBox title="Region list"  >
                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center' }}>
                                    <SearchBox
                                          placeholder='Search by name, mimu code'
                                          changedSearchTerm={(val) => changeSearchTerm(val)}
                                          sx={{ width: 300 }} />
                              </Box>
                              <Box sx={{display: "flex", gap: '10px'}}>
                                    <LoadingButton
                                          isLoading={false}
                                          label="Create"
                                          onClick={handleOnCreateButtonClick}
                                          loadingIconSize={20}
                                          action="createRegion"
                                    />
                                    <LoadingButton
                                          isLoading={false}
                                          label="Upload"
                                          onClick={() => setUploadDialog(prevState => ({ ...prevState, isOpen: true }))}
                                          loadingIconSize={20}
                                          action="uploadRegion"
                                    />
                              </Box>
                        </SessionBoxHeader>

                        <Divider />

                        <SessionBoxContent>
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={createData(regions)}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleOnRowClick={handleOnRowClick}
                                    handleChangePage={changeCurrentPage}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                              />
                        </SessionBoxContent>

                  </SessionBox>
            </>
      )
}

const UploadHelpTooltip = () => {
      return (
            <HtmlTooltip
                  title={
                        <>
                              <Typography color="inherit">Accept File Formats</Typography>
                              <ul>
                                    <li>xlsx</li>
                              </ul>
                              <Typography color="inherit">Required Column Names</Typography>
                              <ul>
                                    {
                                          fileUploadColumns.map(col => <li key={col}>{col}</li>)
                                    }
                              </ul>
                              <strong>** Note:</strong><i style={{ color: '#dc3545' }}> All column names are case sensitive</i>
                        </>
                  }
            >
                  <HelpOutlineIcon />
            </HtmlTooltip>
      )
}

const DownloadTemplateTooltip = () => {
      const { downloadRegionFileUploadTemplate } = useRegion();
      return (
            <StyledIconButton label="Download Excel Template" onClick={async () => await downloadRegionFileUploadTemplate(fileUploadColumns)}>
                  <DownloadIcon sx={{ color: '#007bff' }} />
            </StyledIconButton>
      )
}

export default RegionList;