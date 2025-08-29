import { Typography } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { BasicTable, Dropdown, LoadingButton, SearchBox, StatusChip, StyledIconButton } from "../../components";
import { useMember } from "../../features";
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import CreateMemberDialog from "./__createMember";
import { useNavigate } from "react-router-dom";
import FileUploader from "../../components/Inputs/FileUploader";
import HtmlTooltip from "../../components/Box/HtmlTooltip";
import EditIcon from "@mui/icons-material/Edit";
import DownloadIcon from '@mui/icons-material/Download';
import { formatVal } from "../../utils/string";
import { getTotalAmountFromArray } from "../../utils/arrayFunc";

const smsStatusFilterValue = {
      Sent: 'Sent',
      DELIVERED: "Delivered",
      PENDING: "Pending",
      UNDELIVERED: "Undelivered",
      UNKNOWN: "Unknown",
      ERROR: "Error",
      None: ""
}

const statusFilterValue = {
      Active: 'active',
      Inactive: 'inactive',
      Unverified: 'unverified',
      None: ""
}

const columns = [
      { id: 'member_id', label: 'ID', minWidth: 100 },
      { id: 'name', label: 'Name', minWidth: 100 },
      { id: 'phone_no', label: 'Phone No', minWidth: 100 },
      { id: 'position_name', label: 'Position', minWidth: 100 },
      { id: 'credit_point', label: 'Credit account', minWidth: 100 },
      { id: 'status', label: 'Status', minWidth: 100 },
      { id: 'sms_action', label: 'SMS Status', minWidth: 100 },
      { id: 'actions', label: 'Actions', minWidth: 100 }
];

const fileUploadColumns = [
      'myanmar name',
      'father name',
      'id no',
      'nrc no',
      'phone no',
      'age',
      'disabled',
      'non-beneficiary',
      'farm type id',
      'crop type id',
      'position id',
      'own no of acre',
      'rent no of acre',
      'gender'
]

/**
 * ### Member tab content
 * @param {String} committeeId  
 * @returns 
 */
const MemberTabContent = (props) => {
      const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
      const [refreshFlag, setRefreshFlag] = useState(false);
      const [uploadDialog, setUploadDialog] = useState({
            isOpen: false,
            isSuccess: false,
            isError: false,
            errorMessage: ''
      });
      const navigate = useNavigate();

      const {
            members,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            isError,
            errorMessage,
            searchTermForCommittee,
            statusFilterForCommittee,
            smsStatusFilterForCommittee,
            fetchMemberListByCommitteeId,
            createMultipleMembers,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTermForCommittee,
            changeStatusFilterForCommittee,
            changeSMSStatusFilterForCommittee
      } = useMember();

      const editMember = (val) => {
            setDialogProps({
                  data: {
                        ...val,
                        committee_id: props.committeeId,
                  },
                  isOpen: true,
                  mode: 'edit'
            })
      };

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        _id: item._id,
                        member_id: item.member_id,
                        name: item.mm_name,
                        phone_no: item.phone_no,
                        position_name: item.position?.mm_name,
                        credit_point: formatVal(getTotalAmountFromArray(item.point_amount), 'number'),
                        actions: 
                              <StyledIconButton onClick={(e) => { e.stopPropagation(); editMember(item) }} label="Edit" actionName="editMember">
                                    <EditIcon sx={{ paddig: '10px' }} />
                              </StyledIconButton>,
                        status: <StatusChip type={`${item.status == 'active' ? 'success' : item.status == 'inactive' ? 'error' : 'warning'}`} text={item.status} />,
                        sms_action: item.sms_actions ? <StatusChip type={`${item.sms_actions == 'Delivered' ? 'success' : item.sms_actions == 'Sent' ? 'warning' : 'error'}`} text={item.sms_actions} /> : null
                  }
            })
      }

      function uploadMembers(file) {
            setUploadDialog(prevState => ({ ...prevState, isSuccess: false, isError: false, errorMessage: '' }))
            createMultipleMembers(file, props.committeeId).then(() => {
                  setUploadDialog(prevState => ({ ...prevState, isSuccess: true }));
                  setRefreshFlag(!refreshFlag);
                  props.onMemberCreateSuccess();
            }).catch(errMsg => {
                  setUploadDialog(prevState => ({
                        ...prevState,
                        isError: true,
                        errorMessage: `<ul>${errMsg.split("\n").map(str => `<li>${str}</li>`).join('<br/>')}</ul>`
                  }));
            })
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchMemberListByCommitteeId(props.committeeId);
      }, [refreshFlag, currentPage, rowsPerPage, totalRows, searchTermForCommittee, statusFilterForCommittee, smsStatusFilterForCommittee]);

      return (
            <Box sx={{ mt: 1 }}>
                  {dialogProps.isOpen &&
                        <CreateMemberDialog
                              dialogProps={dialogProps}
                              handleClose={() => setDialogProps({ data: { committee_id: props.committeeId }, isOpen: false, mode: 'view' })}
                              onCreateSuccess={() => { setRefreshFlag(!refreshFlag); props.onMemberCreateSuccess() }}
                        />
                  }
                  <FileUploader
                        isOpen={uploadDialog.isOpen}
                        onClose={() => setUploadDialog(prevState => ({ ...prevState, isOpen: false, isError: false, isSuccess: false, errorMessage: '' }))}
                        maxFileSizeLimit={2}
                        accept={[".xlsx"]}
                        isError={uploadDialog.isError}
                        errorMessage={uploadDialog.errorMessage}
                        isSuccess={uploadDialog.isSuccess}
                        title="Upload Members"
                        onUpload={uploadMembers}
                        helpTooltip={<>
                              <UploadHelpTooltip />
                              <DownloadTemplateTooltip />
                        </>}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: 'flex', gap: '10px', width: 'fit-content' }}>
                              <Dropdown
                                    placeholder="Filter By Status"
                                    selectedOption={(position) => changeStatusFilterForCommittee(position?.value || '')}
                                    dataSource={Object.keys(statusFilterValue).map(k => ({ label: k, value: statusFilterValue[k] }))}
                                    sx={{ minWidth: '200px' }}
                              />
                              <Dropdown
                                    placeholder="Filter By SMS Status"
                                    selectedOption={(position) => changeSMSStatusFilterForCommittee(position?.value || '')}
                                    dataSource={Object.keys(smsStatusFilterValue).map(k => ({ label: k, value: smsStatusFilterValue[k] }))}
                                    sx={{ minWidth: '200px' }}
                              />
                              <SearchBox
                                    initVal={searchTermForCommittee}
                                    placeholder="Search by name, Phone no, ID"
                                    changedSearchTerm={(searchTerm) => { changeSearchTermForCommittee(searchTerm) }}
                                    sx={{ minWidth: 200 }}
                              />
                        </Box>
                        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={() => setUploadDialog(prevState => ({ ...prevState, isOpen: true }))}
                                    loadingIconSize={20}
                                    action="uploadMemberExcel"
                              >
                                    <FileUploadIcon sx={{ mr: 2 }} /> Upload
                              </LoadingButton>
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={() => setDialogProps({
                                          data: { committee_id: props.committeeId },
                                          isOpen: true, mode: 'create'
                                    })}
                                    loadingIconSize={20}
                                    action="createMemberUnderCommittee"
                                    variant= 'text'
                              >
                                    <AddIcon sx={{ mr: 2 }} /> Create new
                              </LoadingButton>
                        </Box>
                  </Box>
                  <BasicTable
                        isLoading={isLoading}
                        isError={isError}
                        errorMsg={errorMessage}
                        onError={() => handleOnError()}
                        columnsConfig={columns}
                        rowData={createData(members)}
                        rowsPerPage={rowsPerPage}
                        page={currentPage}
                        totalRow={totalRows}
                        handleChangePage={(val) => {
                              changeCurrentPage(val);
                        }}
                        handleChangeRowsPerPage={(val) => {
                              changeRowsPerPage(val);
                        }}
                        handleOnRowClick={(row) => navigate('members/' + row._id, { state: { name: row.name } })}
                  />
            </Box>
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
                              <strong>** Note:</strong><i style={{ color: '#dc3545' }}> All column names are case sensitive expect crop type</i>
                        </>
                  }
            >
                  <HelpOutlineIcon />
            </HtmlTooltip>
      )
}

const DownloadTemplateTooltip = () => {
      const { downloadMemberFileUploadTemplate } = useMember();
      return (
            <StyledIconButton label="Download Excel Template" onClick={() => downloadMemberFileUploadTemplate(fileUploadColumns)}>
                  <DownloadIcon sx={{ color: '#007bff' }} />
            </StyledIconButton>
      )
}

export default MemberTabContent;