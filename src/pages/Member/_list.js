import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { BasicTable, SearchBox, StyledTab, StyledTabs, LocationSelector, SessionBox, SessionBoxTabPanel, SessionBoxHeader, SessionBoxContent, TYDatePicker, Dropdown, ClearFilterButton, LoadingButton } from "../../components";
import { useMember, useMetaData, useUser } from "../../features";
import EditIcon from '@mui/icons-material/Edit';
import { useLocation, useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";
import EditMemberDialog from './_EditMember';
import { getTotalAmountFromArray } from '../../utils/arrayFunc';
import { useConfirmDialog } from "../../providers";

const createData = (data = []) => {
      return data.map(item => {
            return {
                  ...item,
                  village_name: item?.committee_name ? item.committee_name : item?.village_name ? item.village_name : '-',
                  position: item?.position_name ?? '-',
                  created_at: formatVal(item.created_at, 'date'),
                  // credit_point: formatVal(item.credit_point, 'number'),
                  point_amount: formatVal(getTotalAmountFromArray(item?.point_amount), 'number'),
                  action: (<>
                        <EditIcon sx={{ paddig: '10px' }} onClick={(e) => { e.stopPropagation(); }} />
                  </>)
            }
      })
}

const memberTypes = [
      {label: 'Beneficiary', value: 'Beneficiary'},
      {label: 'Non-beneficiary', value: 'Non-beneficiary'}
];

const MemberList = () => {
      const {
            members,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            isError,
            errorMessage,
            searchTerm,
            statusFilter,
            regionCodeFilter,
            townshipCodeFilter,
            villageTractCodeFilter,
            villageCodeFilter,
            positionFilter,
            memberTypeFilter,
            createdDateFilter,
            apiAction,

            fetchMemberList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeStatusFilter,
            changeRegionCodeFilter,
            changeTownshipCodeFilter,
            changeVillageTractCodeFilter,
            changeVillageCodeFilter,
            changePositionFilter,
            changeCreatedDateFilter,
            exportMemberData,
            changeMemberTypeFilter
      } = useMember();

      const { memberPositions, refreshMetaData } = useMetaData();
      const { hasPermission } = useUser();
      const { ConfirmDialog, showConfirmDialog } = useConfirmDialog();

      const [tab, setTab] = useState(0);
      const [resetFlag, setResetFlag] = useState(false);
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const [isEditDialogOpen, setEditDialogOpen] = React.useState(false);
      const [selected, setSelected] = React.useState('');
      const location = useLocation();
      const { hash, pathname } = location;
      const navigate = useNavigate();

      const handleLocationSelected = (location) => {
            changeRegionCodeFilter(location.region?.id ?? '');
            changeTownshipCodeFilter(location.township?.id ?? '');
            changeVillageTractCodeFilter(location.villageTract?.id ?? '');
            changeVillageCodeFilter(location.village?.id ?? '');
      }

      const editMember = (val) => {
            setSelected(val);
            setEditDialogOpen(true);
      }

      const columns = [
            { id: 'member_id', label: 'ID', minWidth: 100 },
            { id: 'mm_name', label: 'Name (MM)', minWidth: 100 },
            { id: 'phone_no', label: 'Phone No', minWidth: 100 },
            { id: 'village_name', label: 'Village name', minWidth: 100 },
            { id: 'position', label: 'Member position', minWidth: 100 },
            { id: 'point_amount', label: 'Credit Account', minWidth: 100 },
            { id: 'created_at', label: 'Created date' },
      ];
      hasPermission('editMember') && columns.push({
            id: 'actions', label: 'Action', minWidth: 50, align: 'right', actions: [
                  { tootlTip: 'edit', onActionClick: (val) => editMember(val), icon: "edit" }
            ]
      });

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchMemberList();
      }, [currentPage, rowsPerPage, searchTerm, statusFilter, regionCodeFilter, townshipCodeFilter, villageTractCodeFilter, villageCodeFilter, positionFilter, memberTypeFilter, createdDateFilter, refreshFlag]);

      useEffect(() => {
            refreshMetaData(['member_position']);
            changeCurrentPage(0);
      }, [0]);

      useEffect(() => {
            if (hash == '#active') {
                  setTab(0)
                  changeStatusFilter('active');
            } else if (hash == '#inactive') {
                  setTab(1)
                  changeStatusFilter('inactive');
            } else if (hash == '#unverified') {
                  setTab(2)
                  changeStatusFilter('unverified');
            } else {
                  setTab(0)
                  changeStatusFilter('active');
            }
      });

      function handleOnRowClick(row) {
            if (!hasPermission('viewMemberDetail')) return;

            navigate(row._id, { state: { name: row.mm_name, hash: hash } });
      }

      function handleOnSwitchTab(status) {
            navigate(pathname + `#${status}`)
            changeStatusFilter(status);
      }

      const onExport = async () => {
            try {
                  if (!hasPermission('exportCSV')) return;
                  await exportMemberData(regionCodeFilter, townshipCodeFilter, villageTractCodeFilter, villageCodeFilter, positionFilter, createdDateFilter);
            } catch (err) {
                  console.error(err)
            }
      }

      const onConfirmExport = () => {
            showConfirmDialog({
                  type: 'warning',
                  title: 'Export Members Data',
                  message: 'Are you sure you want to export the selected members data?',
                  handleConfirm: () => onExport()
            });
      }

      return (
            hasPermission('viewMemberList') &&
            <>
                  <ConfirmDialog />
                  <EditMemberDialog open={isEditDialogOpen} selected={selected} onClose={() => setEditDialogOpen(false)} />
                  <SessionBox>
                        <SessionBoxTabPanel>
                              <StyledTabs value={tab}>
                                    <StyledTab label='Active' id={0} onClick={() => handleOnSwitchTab('active')} />
                                    <StyledTab label='Inactive' id={1} onClick={() => handleOnSwitchTab('inactive')} />
                                    <StyledTab label='Unverified' id={2} onClick={() => handleOnSwitchTab('unverified')} />
                              </StyledTabs>
                        </SessionBoxTabPanel>

                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <SearchBox
                                          placeholder='Search by ID, phone no, name'
                                          changedSearchTerm={changeSearchTerm}
                                          reset={resetFlag}
                                          sx={{ width: 300 }}
                                    />
                                    <LocationSelector
                                          selectedlocation={(val) => handleLocationSelected(val)}
                                          reset={resetFlag}
                                          option={4} />
                                    <Dropdown
                                          placeholder="Filter By Position"
                                          selectedOption={(position) => changePositionFilter(position?._id || '')}
                                          dataSource={memberPositions.map(p => ({ ...p, label: p.en_name }))}
                                          sx={{ minWidth: '200px' }}
                                          reset={resetFlag}
                                    />
                                    <TYDatePicker
                                          label={"Filter By Date"}
                                          value={createdDateFilter}
                                          setDate={changeCreatedDateFilter}
                                          reset={resetFlag}
                                    />
                                    <Dropdown
                                          placeholder="Filter By Member Type"
                                          selectedOption={(type) => changeMemberTypeFilter(type?.value || '')}
                                          dataSource={memberTypes}
                                          sx={{ minWidth: '200px' }}
                                          reset={resetFlag}
                                    />
                                    <ClearFilterButton onClearFilter={() => setResetFlag(!resetFlag)} />
                              </Box>
                              {
                                    hasPermission('exportCSV') &&
                                    <LoadingButton
                                          isLoading={apiAction.isLoading}
                                          label="Export"
                                          onClick={onConfirmExport}
                                          loadingIconSize={20}
                                          disabled={!regionCodeFilter && !positionFilter && !createdDateFilter}
                                    />
                              }
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={createData(members)}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleChangePage={(val) => changeCurrentPage(val)}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                                    handleOnRowClick={handleOnRowClick} />
                        </SessionBoxContent>
                  </SessionBox>
            </>
      )
}

export default MemberList;
