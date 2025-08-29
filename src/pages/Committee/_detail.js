import { Box, Chip, Divider, MenuItem, Step, StepLabel, Stepper, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import BarChartIcon from '@mui/icons-material/BarChart';
import { useCommittee, useUser } from "../../features";
import { useConfirmDialog, useNoti } from '../../providers';
import { MoreHoriz } from "@mui/icons-material";
import { ChangePhoneNumberDialog, MenuPopper, CommitteePieChart, ReadOnlyTextBox, SessionBox, SessionBoxContent, SessionBoxHeader, StyledIconButton, StyledTab, StyledTabs, BalanceTreeView } from "../../components";
import MemberTabContent from "./__memberList";
import DepositTabContent from "./__depositList";
import FundTransferedTabContent from "./__fundTransteredList";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import LoanTabContent from "./_loanList";
import OrderTabContent from "./_orderList";
import { formatVal } from "../../utils/string";
// import dayjs from "dayjs";
import CommitteeLoanLoanSummaryChart from "./_CommitteeLoanSummaryChart";
import { getTotalAmountFromArray } from "../../utils/arrayFunc";


const LostRateChip = (props) => {
      return (
            <Chip
                  sx={{
                        bgcolor: props.percent == 0 ? (theme) => theme.palette.info.main : (theme) => theme.palette.error.main,
                        fontWeight: 600,
                        color: 'white',
                        padding: '3px 3px 0px 3px',
                        height: 22
                  }}
                  label={`${props.percent}% lost`} />
      )
}

/**
 * ## Committee detail dialog
 * @param {Boolean} isOpen if true, dialog is shown
 * @param {String} committeeId Committee id to pass for detail
 * @param {Function} handleClose Callback function to close the dialog
 * @returns 
 */
const CommitteeDetail = () => {
      const { showNoti } = useNoti();
      const { committee_id } = useParams();
      const { hasPermission } = useUser();
      const location = useLocation();
      const navigate = useNavigate();
      const hash = location.hash;
      const path = location.pathname;
      const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();

      const [showChart, setShowChart] = React.useState(false);

      const {
            resetCommitteePin,
            getCommitteeDetail,
            getCommitteeDashboardData,
            deactivateCommittee,
            activateCommittee,
            changeToVerifying,
            changeCommitteePhoneNumber,
            isLoading,
            isError,
            errorMessage
      } = useCommittee();
      // const { createFundingHandover } = useFundingHandover();
      const [committee, setCommittee] = useState(null);
      const [anchorEl, setAnchorEl] = React.useState(null);
      const showPopper = Boolean(anchorEl);
      const [tab, setTab] = useState(0);
      const [changePhNo, setChangePhNo] = React.useState({ isOpen: false, isError: false, isLoading: false, errorMessage: "" });

      const [refreshFlag, setRefreshFlag] = useState(false);
      const [committeeDashboardData, setCommitteeDashboardData] = useState(null);

      useEffect(() => {
            const controller = new AbortController();
            getCommitteeDetail(committee_id, { signal: controller.signal }).then(data => {
                  setCommittee(data);
            });
            getCommitteeDashboardData(committee_id, { signal: controller.signal }).then(data => {
                  setCommitteeDashboardData(data);
            });
            return () => controller.abort();
      }, [committee_id, refreshFlag]);

      useEffect(() => {
            if (hash === '#member' && hasPermission('viewMemberListUnderCommittee')) {
                  setTab(0)
            } else if(hash === '#fund_transfer' && hasPermission('viewFundTransferListUnderCommittee')){
                  setTab(1)  
            } else if (hash === '#deposit' && hasPermission('viewDepositListUnderCommittee')) {
                  setTab(2)
            } else if (hash === '#loan' && hasPermission('viewLoanListUnderCommittee')) {
                  setTab(3)
            } else if (hash === '#order' && hasPermission('viewOrderListUnderCommittee')) {
                  setTab(4)
            }
      }, [hash]);

      const handleResetPin = async (committee_id) => {
            await resetCommitteePin(committee_id);
      }


      const handleActivateCommittee = (committee_id) => {
            activateCommittee(committee_id).then(() => {
                  setRefreshFlag(!refreshFlag);
            });
      }

      const handleCommitteeVerifying = (committee_id) => {
            changeToVerifying(committee_id).then(() => {
                  setRefreshFlag(!refreshFlag);
            });
      }

      const handleDeactivateCommittee = (committee_id) => {
            deactivateCommittee(committee_id).then(() => {
                  setRefreshFlag(!refreshFlag);
            });
      }

      const handleLostPointNumberValue = (val) => {
            return Number.isInteger(val) ? val : val.toFixed(2);
      }

      function getCommitteeStatusAction(committeeStatus) {
            const color = {
                  success: '#28a745',
                  danger: '#dc3545',
                  warning: '#ffc107'
            }

            return {
                  Text: () => (
                        committeeStatus == 'draft' ? 'Verifying' :
                              committeeStatus == 'verifying' ? 'Activate' :
                                    'Activate'
                  ),
                  Action: () => (
                        committeeStatus == 'draft' ? handleCommitteeVerifying(committee_id) :
                              committeeStatus == 'verifying' ? handleActivateCommittee(committee_id) :
                                    handleActivateCommittee(committee_id)
                  ),
                  ActionColor: () => (
                        committeeStatus == 'draft' ? color.warning :
                              committeeStatus == 'verifying' ? color.success :
                                    color.success
                  ),
                  Color: () => (
                        committeeStatus == 'draft' ? color.warning :
                              committeeStatus == 'verifying' ? color.success :
                                    color.success
                  )
            }
      }

      const onCommitteeAction = () => {
            const status = committee?.status ?? {};
            const type = (status == 'draft' ? 'warning' : 'success')
            const title = getCommitteeStatusAction(committee?.status).Text() + ' committee?';
            const description = (
                  status == 'draft' ? `Member အားလုံးထည့်သွင်းပြီးပါပြီ` :
                        status == 'verifying' ? `Are you sure you want to activate ${committee.mm_committee_name}?` : "");

            showConfirmDialog({
                  type,
                  title,
                  description,
                  handleConfirm: () => {
                        getCommitteeStatusAction(committee?.status).Action();
                  }
            });
      }

      const openChangePhNoDialog = () => {
            setChangePhNo(prevState => ({ ...prevState, isOpen: true }));
      }

      const closeChangePhNoDialog = () => {
            setChangePhNo({ isOpen: false, isError: false, isLoading: false, errorMessage: '' });
      }

      const onChangePhNumber = (phone_no) => {
            let committeeData = {
                  _id: committee_id,
                  phone_no
            };
            changeCommitteePhoneNumber(committeeData).then(statusCode => {
                  if (statusCode == 200) {
                        showNoti('Committee Phone number is successfully changed!', 'success');
                  }
                  closeChangePhNoDialog();
                  setRefreshFlag(!refreshFlag);
            }).catch(errMsg => {
                  setChangePhNo(prevState => ({ ...prevState, isLoading: false, isError: true, errorMessage: errMsg }));
            })
      }
      const statusData = {
            active: committeeDashboardData?.commiteeMemberCounts?.active,
            inactive: committeeDashboardData?.commiteeMemberCounts?.inactive,
            verrifying: committeeDashboardData?.commiteeMemberCounts?.verrifying,
            unverified: committeeDashboardData?.commiteeMemberCounts?.unverified
      }

      const genderData = {
            male: committeeDashboardData?.commiteeMemberCounts?.male,
            female: committeeDashboardData?.commiteeMemberCounts?.female,
      }



      return (
            committee &&
            <>
                  <ChangePhoneNumberDialog
                        title="Change Committee Phone Number"
                        isOpen={changePhNo.isOpen}
                        handleClose={closeChangePhNoDialog}
                        submit={(phone_no) => onChangePhNumber(phone_no)}
                        isError={changePhNo.isError}
                        errorMessage={changePhNo.errorMessage}
                        isLoading={changePhNo.isLoading}
                  />
                  <CommitteeLoanLoanSummaryChart
                        isOpen={showChart}
                        data={{ funded_amount: getTotalAmountFromArray(committee.funded_amount), loan_summary: committee.loan_summary }}
                        handleClose={() => setShowChart(false)}
                  />
                  <SessionBox
                        title={
                              <>
                                    {committee?.mm_committee_name + '  '}
                                    <LostRateChip percent={handleLostPointNumberValue(committee?.lost_rate_percent)} />
                              </>
                        }
                        isLoading={isLoading}
                        isError={isError}
                        errorMessage={errorMessage}
                  >
                        <ActionMenu
                              committeeData={committee}
                              anchorEl={anchorEl}
                              showPopper={showPopper}
                              setAnchorEl={setAnchorEl}
                              showConfirmDialog={showConfirmDialog}
                              handleResetPin={handleResetPin}
                              openChangePhNoDialog={openChangePhNoDialog}
                              handleDeactivateCommittee={handleDeactivateCommittee}
                              handleActivateCommittee={handleActivateCommittee} />

                        <ConfirmDialog />
                        <SessionBoxHeader>
                              <Box id={'SessionBoxHeaderLv2'} sx={{ width: '100%' }}>

                                    {/* Committee Detail Info */}
                                    <Box sx={{ width: '100%', overflow: 'none', }}>

                                          {/* Stepper Area */}
                                          <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

                                                <Box sx={{ width: "40%", my: "25px", marginLeft: "0px" }}>
                                                      <StepperComponent status={committee.status} onClick={() => onCommitteeAction()} member_count={committee?.members?.length} />
                                                </Box>

                                                <Box sx={{ width: "50%" }}>
                                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flexDirection: 'row-reverse' }}>
                                                            <StyledIconButton label='Actions' onClick={(e) => setAnchorEl(e.currentTarget)} >
                                                                  <MoreHoriz />
                                                            </StyledIconButton>
                                                            <LostRateChip percent={handleLostPointNumberValue(committee.lost_rate_percent)} />
                                                            {
                                                                  committee?.loan_summary && committee.loan_summary.length !== 0 && (
                                                                        <StyledIconButton label="Close" onClick={() => setShowChart(true)}>
                                                                              <BarChartIcon />
                                                                        </StyledIconButton>
                                                                  )
                                                            }
                                                      </Box>
                                                </Box>

                                          </Box>

                                          <Box sx={{
                                                width: '100%', display: 'grid', gridTemplateColumns: '4fr 2fr', alignItems: 'flex-start', px: '0px'
                                          }}>

                                                {/* Information Area */}
                                                <Box sx={{}}>

                                                      {/* Dashboard Area */}
                                                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr', mb: '40px', alignItems: 'center' }}>

                                                            <NumberWidget label={"Deposit"} value={committeeDashboardData?.deposit?.depositCount} />
                                                            <NumberWidget label={"Loan"} value={committeeDashboardData?.loanContract?.loanCount} />
                                                            <NumberWidget label={"Member"} value={committeeDashboardData?.commiteeMemberCounts?.total} />
                                                            <NumberWidget label={"Non-Financial"} value={committeeDashboardData?.commiteeMemberCounts?.noneFinancial} />

                                                            <Box sx={{ display: 'grid', justifyItems: 'center', width: '100%', height: '100%' }}>
                                                                  <CommitteePieChart title={'status'} data={statusData} />
                                                            </Box>
                                                            <Box sx={{ display: 'grid', justifyItems: 'center', width: '100%', height: '100%' }}>
                                                                  <CommitteePieChart title={'Gender'} data={genderData} />
                                                            </Box>
                                                      </Box>

                                                      <Divider />

                                                      {/* Other Infos */}
                                                      <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'center', columnGap: '10px', rowGap: '10px', mt: '20px' }}>
                                                            <ReadOnlyTextBox label='Location' value={`${committee?.region?.en_name} > ${committee?.township?.en_name} > ${committee?.village_tract?.en_name} `} />
                                                            <ReadOnlyTextBox label='Contact Number' value={formatVal(committee?.username)} />
                                                            <ReadOnlyTextBox label='Created At' value={formatVal(committee?.created_at, 'date')} />
                                                            <ReadOnlyTextBox label='Cash Collection Date' value={committee?.lastDeposit?.cash_collection_date ? formatVal(committee?.lastDeposit.cash_collection_date, 'date') : '-'} />
                                                            <ReadOnlyTextBox label='Next Deposit Date' value={committee?.lastDeposit?.next_deposit_date ? formatVal(committee?.lastDeposit.next_deposit_date, 'date') : '-'} />
                                                            <ReadOnlyTextBox label='Updated At' value={committee?.updated_by ? formatVal(committee?.updated_at, 'date') : formatVal(committee?.created_at, 'date')} />
                                                      </Box>
                                                </Box>

                                                {/* Ledger Balance Area */}
                                                <Box sx={{
                                                      overflowY: 'auto',
                                                      maxHeight: 300,
                                                      paddingLeft: 6
                                                      //     minHeight: 270, flexGrow: 1, maxWidth: 300
                                                }}>
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.funded_amount}
                                                            label="FUNDED AMOUNT"
                                                            total={committeeDashboardData?.committeeFinance?.funded_total}
                                                      />
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.current_amount}
                                                            label="CURRENT AMOUNT"
                                                            total={committeeDashboardData?.committeeFinance?.current_total}
                                                      />
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.cash_amount}
                                                            label="CASH IN HAND"
                                                            total={committeeDashboardData?.committeeFinance?.cash_total}
                                                      />
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.point_amount}
                                                            label="POINT IN HAND"
                                                            total={committeeDashboardData?.committeeFinance?.point_total}
                                                      />
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.member_points}
                                                            label="ISSUED TO MEMBERS"
                                                            total={committeeDashboardData?.committeeFinance?.member_points_total}
                                                      />
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.AR_from_farmer}
                                                            label="AR FROM FARMERS"
                                                            total={committeeDashboardData?.committeeFinance?.ar_from_farmer_total}
                                                      />
                                                      <BalanceTreeView
                                                            data={committeeDashboardData?.committeeFinance?.lost}
                                                            label="Lost"
                                                            total={committeeDashboardData?.committeeFinance?.lost_total}
                                                      />
                                                </Box>
                                          </Box>
                                    </Box>

                                    {/* Tabs */}
                                    <Box sx={{ width: '100%', mt: 2, mb: -3 }}>
                                          <StyledTabs value={tab}>
                                                {hasPermission('viewMemberListUnderCommittee') && <StyledTab label='Member' id={0} onClick={() => navigate(path + '#member', { state: { name: committee.mm_committee_name } })} />}
                                                {hasPermission('viewFundTransferListUnderCommittee') && <StyledTab label='Fund Transfer' id={0} onClick={() => navigate(path + '#fund_transfer', { state: { name: committee.mm_committee_name } })} />}
                                                {hasPermission('viewDepositListUnderCommittee') && <StyledTab label='Deposit Contract' id={0} onClick={() => navigate(path + '#deposit', { state: { name: committee.mm_committee_name } })} />}
                                                {hasPermission('viewLoanListUnderCommittee') && <StyledTab label='Loan Contract' id={0} onClick={() => navigate(path + '#loan', { state: { name: committee.mm_committee_name } })} />}
                                                {hasPermission('viewOrderListUnderCommittee') && <StyledTab label='Order' id={0} onClick={() => navigate(path + '#order', { state: { name: committee.mm_committee_name } })} />}
                                          </StyledTabs>
                                    </Box>
                              </Box>
                        </SessionBoxHeader>

                        {/* List View Area */}
                        <SessionBoxContent noPaddingTop>
                              <Box sx={{ width: '100%' }}>
                                    {tab == 0 && hasPermission('viewMemberListUnderCommittee') && <MemberTabContent committeeId={committee_id} onMemberCreateSuccess={() => setRefreshFlag(!refreshFlag)} />}
                                    {tab == 1 && hasPermission('viewFundTransferListUnderCommittee') && <FundTransferedTabContent committee={committee} officeId={committee.office_id} />}
                                    {tab == 2 && hasPermission('viewDepositListUnderCommittee') && <DepositTabContent committeeId={committee_id} officeId={committee.office_id} />}
                                    {tab == 3 && hasPermission('viewLoanListUnderCommittee') && <LoanTabContent committeeId={committee_id} />}
                                    {tab == 4 && hasPermission('viewOrderListUnderCommittee') && <OrderTabContent committeeId={committee_id} onOrderCreateSuccess={() => setRefreshFlag(!refreshFlag)}/>}
                              </Box>
                        </SessionBoxContent>

                  </SessionBox>

            </>
      )
}

const NumberWidget = ({ label, value }) => {
      return (
            <Box sx={{ display: 'grid', justifyItems: 'center', borderLeft: '1px solid rgba(0, 0, 0, 0.12)' }}>
                  <Typography variant="h6" mb={0} fontSize="14px">{label}</Typography>
                  <Typography variant="h3" mb={1}>{value}</Typography>
            </Box>)
}

function StepperComponent(props) {

      const getActiveInactive = () => {
            return status === 'inactive' ? 'inactive' : 'active';
      }
      const status = props.status;
      const member_count = props.member_count;
      const steps = ['draft', 'verifying', getActiveInactive()];
      const activeStep = steps.indexOf(status);

      const color = {
            active: '#28a745',
            inactive: '#dc3545',
            warning: (theme) => theme.palette.primary.main
      }


      const handleStep = (e, step) => {
            e.stopPropagation();
            if (activeStep + 1 == step) {
                  if (!(status === 'draft' && member_count === 0)) {
                        props.onClick();
                  }
            }
      };

      const getStepColor = (status) => {
            return status === 'active' ? color.active : status === 'inactive' ? color.inactive : color.warning;
      }

      useEffect(() => { }, [props.status, member_count])
      return (
            <Box sx={{ width: '100%' }}>
                  <Stepper activeStep={activeStep}  >
                        {steps.map((label, index) => (
                              <Step key={`${label}-${index}`}
                                    sx={{
                                          '& .MuiStepLabel-root .Mui-active': {
                                                color: getStepColor(status)
                                          }
                                    }}
                              >
                                    <StepLabel onClick={(e) => handleStep(e, index)} sx={{}}>
                                          {label}
                                    </StepLabel>
                              </Step>
                        ))}
                  </Stepper>
            </Box>
      )

}

function ActionMenu({ committeeData, anchorEl, showPopper, setAnchorEl, showConfirmDialog, handleResetPin, handleDeactivateCommittee, handleActivateCommittee, openChangePhNoDialog }) {
      const { hasPermission } = useUser();
      return (
            <MenuPopper anchorEl={anchorEl} open={showPopper} handleClose={() => setAnchorEl(null)}>
                  {
                        hasPermission('committeeResetPIN') &&
                        <>
                              <MenuItem onClick={() => {
                                    showConfirmDialog({
                                          type: 'warning',
                                          title: 'Reset the committee pin?',
                                          description: `Are you sure you want to reset the pin for ${committeeData.mm_committee_name} committee`,
                                          handleConfirm: () => handleResetPin(committeeData._id)
                                    });
                              }}>
                                    Reset PIN
                              </MenuItem>
                              <Divider />
                        </>

                  }
                  {
                        hasPermission('changeCommitteePhoneNumber') &&
                        <>
                              <MenuItem
                                    onClick={() => {
                                          openChangePhNoDialog()
                                    }}  >
                                    Change Phone Number
                              </MenuItem>
                              <Divider />
                        </>
                  }
                  {/* {
                        hasPermission('activateDeactivateCommittees') &&
                        (committeeData.status === 'active' || committeeData.status === 'inactive') &&
                        (<Divider />)
                  } */}

                  {
                        hasPermission('activateDeactivateCommittees') &&
                        (committeeData.status === 'active' || committeeData.status === 'inactive') &&
                        <MenuItem onClick={() => {
                              showConfirmDialog({
                                    type: committeeData.status === 'active' ? 'error' : 'warning',
                                    title: `${committeeData.status === 'active' ? 'Deactivate' : 'Activate'} the committee?`,
                                    description: `Are you sure you want to ${committeeData.status === 'active' ? 'deactivate' : 'activate'} ${committeeData.mm_committee_name} committee.`,
                                    handleConfirm: () => {
                                          committeeData.status === 'active' ? handleDeactivateCommittee(committeeData._id) : handleActivateCommittee(committeeData._id);
                                    }
                              });
                        }}>
                              {committeeData.status === 'active' ? 'Deactivate' : 'Activate'}
                        </MenuItem>
                  }
            </MenuPopper>);
}

export default CommitteeDetail;

