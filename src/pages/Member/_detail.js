import { Typography, MenuItem, Divider } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Box } from '@mui/system';
import { useLocation, useNavigate, useParams } from "react-router-dom";
// Local
import { useMember, useUser } from "../../features";
import { useConfirmDialog, useNoti } from '../../providers';
import { ChangePhoneNumberDialog, MenuPopper, ReadOnlyTextBox, SessionBox, SessionBoxHeader, SessionBoxContent, StatusChip, StyledIconButton, StyledTab, StyledTabs } from "../../components";
import LocationIndicator from "../../components/Box/LocationIndicator";
import LoanHistoryList from "./_loanHistory";
import { formatVal } from "../../utils/string";
import HistoryIcon from '@mui/icons-material/History';
import MemberTransactionList from "./_transactionHistory";
import { MoreHoriz } from "@mui/icons-material";
import { getTotalAmountFromArray } from "../../utils/arrayFunc";
import InvoiceTabContent from "./_invoicesList";


/**
 * ## Member detail dialog
 * @param {Boolean} isOpen 
 * @param {Function} handleClose
 * @param {Function} onMemberUpdate Callback function to call if any update on member
 * @returns 
 */
const MemberDetail = (props) => {
      const { showNoti } = useNoti();
      const { hasPermission } = useUser();
      const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
      const { isLoading, isError, getMemberDetail, activateMember, deactivateMember, verifyMember, resetMemberPin, changeMemberPhoneNumber } = useMember();
      const [member, setMember] = useState(null);
      const { member_id } = useParams();
      const [anchorEl, setAnchorEl] = React.useState(null);
      const showPopper = Boolean(anchorEl);
      const [changePhNo, setChangePhNo] = React.useState({ isOpen: false, isError: false, isLoading: false, errorMessage: "" });

      /**
       * Eg. like after activated or deactivated committee, need to refresh current committee detail  
       */

      const [refreshFlag, setRefreshFlag] = useState(false);
      const [transactionHistory, setTransactionHistory] = useState({ isOpen: false });


      const [tab, setTab] = useState(0);
      const location = useLocation();
      const navigate = useNavigate();
      const { pathname, hash } = location;

      useEffect(() => {
            if (hash === '#loan_history') {
                  setTab(0)
            } else if (hash === '#invoices') {
                  setTab(1)
            } else {
                  setTab(0)
            }
      }, [hash])

      useEffect(() => {
            const controller = new AbortController();
            getMemberDetail(member_id, { signal: controller.signal }).then(data => {
                  setMember(data);
            });

            return () => controller.abort();

      }, [member_id, refreshFlag]);

      const handleResetMemberPin = () => {
            showConfirmDialog({
                  type: 'warning',
                  title: 'Reset Member Pin?',
                  description: `Are you sure you want to reset ${member.mm_name} pin?`,
                  handleConfirm: async () => {
                        await resetMemberPin(member_id);
                  }
            });
      }

      const handleActivateMember = async () => {
            await activateMember(member_id);
            typeof props.onMemberUpdate == 'function' && props.onMemberUpdate();
            setRefreshFlag(!refreshFlag);
      }

      const handleDeactivateMember = async () => {
            await deactivateMember(member_id);
            typeof props.onMemberUpdate == 'function' && props.onMemberUpdate();
            setRefreshFlag(!refreshFlag);
      }

      const handleVerifyMember = async () => {
            await verifyMember(member_id);
            typeof props.onMemberUpdate == 'function' && props.onMemberUpdate();
            setRefreshFlag(!refreshFlag);
      }


      const onMemberAction = () => {
            const status = member?.status ?? {};
            const type = (status == 'active' ? 'error' : 'success')
            const title = getMemberStatusAction(member?.status).Text() + ' member?';
            const description = (
                  status == 'active' ? `Are you sure you want to deactivate ${member.mm_name}?` :
                        status == 'inactive' ? `Are you sure you want to activate ${member.mm_name}?` :
                              `After member is verified, auto-generated 6 digit pin will be sent to ${member.mm_name} by SMS.`
            );

            showConfirmDialog({
                  type,
                  title,
                  description,
                  handleConfirm: () => {
                        getMemberStatusAction(member?.status).Action()();
                  }
            });
      }

      const getMemberInfoFormat = (data = {}) => {
            return [
                  ['Member ID', data.member_id ?? ''],
                  ['Member Type', data.member_type ?? ''],
                  ['Name (MM)', data.mm_name ?? ''],
                  ['Age (D.O.B)', data.date_of_birth && data.age ? `${data.age ?? 0} years (${data.date_of_birth})` : ''],
                  ['Gender', data.gender ?? ''],
                  ['NRC No', data.nrc_no ?? ''],
                  ['Phone No', data.phone_no ?? ''],
                  [`Father's Name`, data.father_name ?? ''],
                  // ['Credit Balance', data.credit_point ?? ''],
                  ['Credit Balance', formatVal(getTotalAmountFromArray(data.point_amount), 'number') ?? ''],
                  ['Crop type', data.crop_type?.name ?? ''],
                  ['Farm type', data.farm_type?.name ?? ''],
                  ['No of Acre (Own)', data.own_no_of_acre ?? ''],
                  ['No of Acre (Rent)', data.rent_no_of_acre ?? ''],
                  ['Created By', data.created_by ?? '-'],
                  data.created_at ? ['Created At', formatVal(data.created_at, 'date')] : '-',
                  data.updated_by ? ['Updated Date & Time', formatVal(data.updated_at, 'date')] : '',
                  data.updated_by ? ['Updated By', data.updated_by] : ''
            ];
      }



      function getMemberStatusAction(memberStatus) {
            const color = {
                  success: '#28a745',
                  danger: '#dc3545',
                  warning: '#ffc107'
            }

            return {
                  Text: () => (
                        memberStatus == 'active' ? 'Deactivate' :
                              memberStatus == 'inactive' ? 'Activate' :
                                    'Verify'
                  ),
                  Action: () => (
                        memberStatus == 'active' ? handleDeactivateMember :
                              memberStatus == 'inactive' ? handleActivateMember :
                                    handleVerifyMember
                  ),
                  ActionColor: () => (
                        memberStatus == 'active' ? color.danger :
                              memberStatus == 'inactive' ? color.success :
                                    color.success
                  ),
                  Color: () => (
                        memberStatus == 'active' ? color.success :
                              memberStatus == 'inactive' ? color.danger :
                                    color.warning
                  )
            }
      }

      const openChangePhNoDialog = () => {
            setChangePhNo(prevState => ({ ...prevState, isOpen: true }));
      }

      const closeChangePhNoDialog = () => {
            setChangePhNo({ isOpen: false, isError: false, isLoading: false, errorMessage: '' });
      }

      const onChangePhNumber = (phone_no) => {
            let memberData = {
                  _id: member_id,
                  phone_no
            };
            changeMemberPhoneNumber(memberData).then(statusCode => {
                  if (statusCode == 200) {
                        showNoti('Member Phone number is successfully changed!', 'success');
                  }
                  closeChangePhNoDialog();
                  setRefreshFlag(!refreshFlag);
            }).catch(errMsg => {
                  setChangePhNo(prevState => ({ ...prevState, isLoading: false, isError: true, errorMessage: errMsg }));
            })
      }

      return (
            member && hasPermission('viewMemberDetail') &&
            <>
                  <ChangePhoneNumberDialog
                        title="Change Member Phone Number"
                        isOpen={changePhNo.isOpen}
                        handleClose={closeChangePhNoDialog}
                        submit={(phone_no) => onChangePhNumber(phone_no)}
                        isError={changePhNo.isError}
                        errorMessage={changePhNo.errorMessage}
                        isLoading={changePhNo.isLoading}
                  />
                  <SessionBox isLoading={isLoading} isError={isError} onRetry={() => setRefreshFlag(!refreshFlag)}>
                        <ConfirmDialog />
                        <MemberTransactionList isOpen={transactionHistory.isOpen} member_id={member_id} handleClose={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: false }))} />
                        <ActionMenu
                              anchorEl={anchorEl}
                              showPopper={showPopper}
                              setAnchorEl={setAnchorEl}
                              showConfirmDialog={showConfirmDialog}
                              openChangePhNoDialog={openChangePhNoDialog}
                              onMemberAction={onMemberAction}
                              handleResetMemberPin={handleResetMemberPin}
                              getMemberStatusAction={getMemberStatusAction}
                              member={member}
                        />

                        <SessionBoxHeader>
                              <Box id="TopBar" sx={{ width: '100%', }}>

                                    <Box id='TopBarHeader' sx={{ display: 'flex', gap: '30px', mb: 6, mt: 6 }}>
                                          <img src={member?.profileUrl ? member?.profileUrl : "/images/profile.jpeg"}
                                                style={{ height: '150px', width: '150px', objectFit: 'cover', borderRadius: '100%', border: `4px solid ${getMemberStatusAction(member.status).Color()}` }} />

                                          <Box sx={{ display: 'flex', gap: '5px', flexDirection: 'column', p: 0 }}>
                                                <Box sx={{ display: 'flex', gap: '20px', flexDirection: 'row' }}>
                                                      <Typography variant="h2" sx={{ margin: 0, marginTop: '10px' }}>{member.mm_name}</Typography>
                                                      {
                                                            member.is_disabled && (
                                                                  <Typography variant="h5" sx={{ textAlign: 'center', pt: 2, color: "GrayText" }}>
                                                                        {"( Disabled )"}
                                                                  </Typography>
                                                            )
                                                      }
                                                </Box>
                                                <Typography variant="h5" sx={{ margin: 0, marginTop: '5px', color: "GrayText" }}>
                                                      {member.position?.mm_name}
                                                </Typography>
                                                <LocationIndicator
                                                      regionName={member.region?.mm_name}
                                                      townshipName={member.township?.mm_name}
                                                      villageTractName={member.village_tract?.mm_name}
                                                      committeeName={member.committee?.mm_committee_name}
                                                      typoVariant="h5"
                                                />

                                          </Box>
                                          <Box sx={{flexGrow: 1}} />
                                          
                                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 4 }}>
                                                <StatusChip type={`${member.status == 'active' ? 'success' : member.status == 'inactive' ? 'error' : 'warning'}`} text={member.status} sx={{ width: 'fit-content', mt: 2 }} />

                                                <StyledIconButton label="Transaction History" onClick={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: true }))}  >
                                                      <HistoryIcon />
                                                </StyledIconButton>

                                                <StyledIconButton label='Actions' onClick={(e) => setAnchorEl(e.currentTarget)} >
                                                      <MoreHoriz />
                                                </StyledIconButton>
                                          </Box>

                                          <Box sx={{ marginTop: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                                          </Box>

                                    </Box>


                                    <Divider />

                                    {/* <ShadowBox title="Information"> */}
                                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', mt: 4, rowGap: '5px' }}>
                                          {
                                                getMemberInfoFormat(member).map((item, index) => {
                                                      return (
                                                            <ReadOnlyTextBox key={item[index]} label={item[0]} value={item[1]} />
                                                      )
                                                })
                                          }
                                    </Box>
                                    {/* </ShadowBox> */}

                                    <Box sx={{ width: '100%', mt: 2, mb: -3 }}>
                                          <StyledTabs value={tab}>
                                                <StyledTab label="Loan History" id={0} onClick={() => navigate(pathname + '#loan_history', { state: { name: member.mm_name } })} />
                                                <StyledTab label="Invoice List" id={0} onClick={() => navigate(pathname + '#invoices', { state: { name: member.mm_name } })} />
                                          </StyledTabs>
                                    </Box>
                              </Box>

                        </SessionBoxHeader>

                        <SessionBoxContent noPaddingTop>
                              <Box sx={{ width: '100%' }}>
                                    {tab == 0 && hasPermission('viewLoanHistoryUnderMemberDetail') && member?.committee?._id && (
                                          // <ShadowBox title="Loan History">
                                          <LoanHistoryList committee_id={member?.committee?._id} member_id={member_id} />
                                          // </ShadowBox>
                                    )}
                                    {tab == 1 && (
                                          // <ShadowBox title="Invoice List">
                                          <InvoiceTabContent />
                                          // </ShadowBox>
                                    )}
                              </Box>
                        </SessionBoxContent>


                  </SessionBox>
            </>
      )
}


function ActionMenu({ anchorEl, showPopper, setAnchorEl, openChangePhNoDialog, handleResetMemberPin, onMemberAction, getMemberStatusAction, member }) {
      const { hasPermission } = useUser();
      return (
            <MenuPopper anchorEl={anchorEl} open={showPopper} handleClose={() => setAnchorEl(null)}>
                  {
                        member.status !== 'unverified' && hasPermission('memberResetPIN') &&
                        <>
                              <MenuItem
                                    onClick={() => {
                                          handleResetMemberPin()
                                    }}  >
                                    Reset Pin
                              </MenuItem>
                        </>
                  }
                  {
                        (hasPermission('verifyMember') || hasPermission('activateDeactivateMember')) &&
                        <>
                              <MenuItem
                                    onClick={() => {
                                          onMemberAction()
                                    }}  >
                                    {getMemberStatusAction(member.status).Text()}
                              </MenuItem>
                        </>
                  }
                  {
                        hasPermission('changeMemberPhoneNumber') &&
                        <>
                              <MenuItem
                                    onClick={() => {
                                          openChangePhNoDialog()
                                    }}  >
                                    Change Phone Number
                              </MenuItem>
                        </>
                  }
            </MenuPopper>);
}

export default MemberDetail;


