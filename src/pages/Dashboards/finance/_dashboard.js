import React from 'react';
import { Autocomplete, Card, Divider, IconButton, Skeleton, TextField, Tooltip, Typography } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';
import { Box } from '@mui/system';
// LOCAL 
import SvgIcon from '@mui/material/SvgIcon';
import { PieChart, PercentageBar } from '../../../components';
import { formatVal, toFormattedString, toFixed } from '../../../utils/string';
import { useDashboard, useMetaData, useUser } from '../../../features';
import SyncIcon from '@mui/icons-material/Sync';
import TreeItem, { treeItemClasses } from '@mui/lab/TreeItem';
import TreeView from '@mui/lab/TreeView';

function getTotal(initData) {
      let total = 0;
      Object.entries(initData).map((d) => { total += d[1] })
      return total
}

const AdminDashboardPage = () => {
      const { hasPermission } = useUser();
      let iniOffice = { id: null, label: 'All' };
      const [office, setOffice] = React.useState(iniOffice);
      const { adminData, isLoading } = useDashboard();
      const { officeMeta } = useMetaData();
      const { userData } = useUser();

      const [totalLedgerDataV3, setTotalLedgerDataV3] = React.useState({ balance: { totalCredit: 0, totalDebit: 0 }, data: [] });

      React.useEffect(() => {
            // fetchAdminDashboardData(office?.id); // here will be fetching finance dashboard data
      }, [office.id]);

      React.useEffect(() => {
            calculateTotalLedgerDataV3();
      }, [adminData.totalLedgerBalanceV3]);

      function refresh() {
            // fetchAdminDashboardData(office?.id); // here will be fetching finance dashboard data
      }

      function calculateTotalLedgerDataV3() {
            let totalCredit = 0, totalDebit = 0, totalBalance = 0;

            adminData.totalLedgerBalanceV3.length !== 0 && adminData.totalLedgerBalanceV3.forEach(val => {
                  totalCredit += val.credit;
                  totalDebit += val.debit;
                  totalBalance += val.balance;
            })

            setTotalLedgerDataV3({ balance: { totalCredit, totalDebit, totalBalance }, data: adminData.totalLedgerBalanceV3 });
      }

      return (
            hasPermission('viewFinanceDashboard') &&
            <>
                  {officeMeta.filter(of => of.id == userData.office_id && of.is_head)[0] &&
                        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                              <Tooltip title={'Refresh'}>
                                    <IconButton onClick={refresh}><SyncIcon /></IconButton>
                              </Tooltip>
                              <Typography variant='h4' color={'gray'}>{`${office?.label ?? 'All'} Data`}</Typography>
                              <Box sx={{ flexGrow: 1 }} />

                              <Autocomplete
                                    placeholder='Select Office'
                                    size='small'
                                    sx={{ minWidth: 200 }}
                                    options={[iniOffice, ...officeMeta].filter(office => !office.is_head)}
                                    value={iniOffice}
                                    onChange={val => { setOffice(val || iniOffice) }}
                                    renderInput={(params) => <TextField  {...params} />} />

                        </Box>
                  }
                  {
                        isLoading
                              ? <DashboardSkeleton />
                              : <Box sx={{ display: 'flex', flexDirection: 'column' }} gap={4}>

                                    <Box sx={{ display: 'grid', width: '100%', gridTemplateColumns: '1fr 1fr 1fr 1fr', columnGap: 4 }}>
                                          {Object.entries(adminData.user).map((d, idx) => {
                                                return (<PieChart key={idx} title={toFormattedString(d[0], "camel")} data={d[1]} />)
                                          })}
                                    </Box>

                                    <Box sx={{ display: 'grid', width: '100%', gridTemplateColumns: '2fr 2fr', columnGap: 4 }}  >

                                          <Box sx={{ display: 'grid', width: '100%', gridTemplateRows: '1fr 1fr', rowGap: 4 }}>
                                                <Card sx={{ display: 'flex', flexDirection: 'column', p: 4, width: '100%', gap: 2 }}  >
                                                      <Typography variant='caption'>Ledger Balance (MMK)</Typography>
                                                      {Object.entries(adminData.ledger).map((d, idx) => {
                                                            return (<SingleNumberRow key={idx} label={toFormattedString(d[0], "camel")} value={d[1]} />)
                                                      })}
                                                </Card>

                                                <Card sx={{ display: 'flex', flexDirection: 'column', p: 4, width: '100%', gap: 4 }}  >
                                                      <Typography variant='caption'>Issued Point</Typography>
                                                      {Object.entries(adminData.issuedPoint).map((d, idx) => {
                                                            let totalPoint = getTotal(adminData.issuedPoint);
                                                            let label = toFormattedString(d[0], "camel")
                                                            let point = d[1]
                                                            let percent = toFixed(point / totalPoint * 100 || 0);
                                                            return (<PercentageBar key={idx} label={label} point={point} percent={percent} />)
                                                      })}
                                                </Card>


                                          </Box>

                                          <Box>
                                                <Card sx={{ display: 'flex', flexDirection: 'column', p: 4, width: '100%', gap: 1 }}  >
                                                      <Typography variant='caption'>Ledger V2</Typography>

                                                      {/* Header */}
                                                      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                                                            <Typography variant='caption' sx={{ m: 2 }}>{'Accounts'}</Typography>
                                                            <Box sx={{ flexGrow: 1 }} />
                                                            <Typography variant='caption' sx={{ width: 100, m: 2, textAlign: 'right' }}>{'+'}</Typography>
                                                            <Typography variant='caption' sx={{ width: 100, m: 2, textAlign: 'right' }}>{'-'}</Typography>
                                                            <Typography variant='caption' sx={{ width: 100, m: 2, textAlign: 'right' }}>{'Balance'}</Typography>
                                                      </Box>
                                                      <Divider />
                                                      {
                                                            totalLedgerDataV3 && totalLedgerDataV3.data && totalLedgerDataV3.data.length !== 0 && (
                                                                  <TreeViewComponent data={totalLedgerDataV3.data} />
                                                            )
                                                      }

                                                      <Divider />
                                                      {/* Footer */}
                                                      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                                                            <Typography variant='caption' sx={{ m: 2 }}>{'Balance'}</Typography>
                                                            <Box sx={{ flexGrow: 1 }} />
                                                            <Typography variant='caption' sx={{ width: 100, m: 2, textAlign: 'right' }}>{formatVal(totalLedgerDataV3.balance.totalBalance, 'number')}</Typography>
                                                      </Box>

                                                </Card>
                                          </Box>

                                    </Box>

                              </Box>
                  }
            </>
      )
}

export default AdminDashboardPage;

function SingleNumberRow({ label, value }) {

      return (
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Typography variant='body1' sx={{ m: 2 }}>{label}</Typography>
                  <Typography variant='caption' sx={{ m: 2 }}>{formatVal(value, 'number')}</Typography>
            </Box>
      )
}

function DebitCreditRow({ label, debit, credit }) {
      return (
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Typography variant='body1' sx={{ m: 2 }}>{label}</Typography>
                  <Box sx={{ flexGrow: 1 }} ></Box>
                  <Typography variant='body1' sx={{ width: 100, m: 2, textAlign: 'right' }}> {credit.toLocaleString()}</Typography>
                  <Typography variant='body1' sx={{ width: 100, m: 2, textAlign: 'right' }}>{debit.toLocaleString()}</Typography>
                  <Typography variant='body1' sx={{ width: 100, m: 2, textAlign: 'right' }}>{(credit - debit).toLocaleString()}</Typography>
            </Box>
      )
}

function MinusSquare(props) {
      return (
            <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
                  {/* tslint:disable-next-line: max-line-length */}
                  <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 11.023h-11.826q-.375 0-.669.281t-.294.682v0q0 .401.294 .682t.669.281h11.826q.375 0 .669-.281t.294-.682v0q0-.401-.294-.682t-.669-.281z" />
            </SvgIcon>
      );
}

function PlusSquare(props) {
      return (
            <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
                  {/* tslint:disable-next-line: max-line-length */}
                  <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 12.977h-4.923v4.896q0 .401-.281.682t-.682.281v0q-.375 0-.669-.281t-.294-.682v-4.896h-4.923q-.401 0-.682-.294t-.281-.669v0q0-.401.281-.682t.682-.281h4.923v-4.896q0-.401.294-.682t.669-.281v0q.401 0 .682.281t.281.682v4.896h4.923q.401 0 .682.281t.281.682v0q0 .375-.281.669t-.682.294z" />
            </SvgIcon>
      );
}

function CloseSquare(props) {
      return (
            <SvgIcon
                  className="close"
                  fontSize="inherit"
                  style={{ width: 14, height: 14 }}
                  {...props}
            >
                  {/* tslint:disable-next-line: max-line-length */}
                  <path d="M17.485 17.512q-.281.281-.682.281t-.696-.268l-4.12-4.147-4.12 4.147q-.294.268-.696.268t-.682-.281-.281-.682.294-.669l4.12-4.147-4.12-4.147q-.294-.268-.294-.669t.281-.682.682-.281.696 .268l4.12 4.147 4.12-4.147q.294-.268.696-.268t.682.281 .281.669-.294.682l-4.12 4.147 4.12 4.147q.294.268 .294.669t-.281.682zM22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0z" />
            </SvgIcon>
      );
}

const StyledTreeItem = styled((props) => (
      <TreeItem {...props} label={
            <DebitCreditRow key={props.data.account_label} label={props.data.account_label} credit={props.data.credit} debit={props.data.debit} />
      } />
))(({ theme }) => ({
      [`& .${treeItemClasses.iconContainer}`]: {
            '& .close': {
                  opacity: 0.3,
            },
      },
      [`& .${treeItemClasses.group}`]: {
            marginLeft: 15,
            paddingLeft: 18,
            borderLeft: `1px dashed ${alpha(theme.palette.text.primary, 0.4)}`,
      },
}));

const MyTreeItem = (props) => {
      return (
            !props.data?.hidden && (
                  <StyledTreeItem nodeId={'nodeid_' + props.data._id} data={props.data}>
                        {
                              props.data?.sub_accounts &&
                              props.data?.sub_accounts.map((item, i) => {
                                    return <StyledTreeItem key={i} nodeId={'nodeid_' + item._id} data={item} >
                                          {
                                                item && item.sub_accounts &&
                                                item.sub_accounts.map((sub, j) => {
                                                      return <StyledTreeItem key={j} nodeId={'nodeid_' + sub.account_code} data={sub} />
                                                })
                                          }
                                    </StyledTreeItem>
                              })
                        }
                  </StyledTreeItem>
            )
      )
}

function TreeViewComponent(props) {
      return (
            <Box sx={{ display: 'flex', flexGrow: 1, width: '100%', height: '100%', alignItems: 'flex-start', justifyItems: 'flex-start' }}>
                  <TreeView
                        aria-label="customized"
                        defaultExpanded={['1']}
                        defaultCollapseIcon={<MinusSquare />}
                        defaultExpandIcon={<PlusSquare />}
                        defaultEndIcon={<CloseSquare />}
                        sx={{ flexGrow: 1, }}
                  >
                        {
                              props.data.map((item, i) =>
                                    <MyTreeItem key={i} index={i} data={item} />
                              )
                        }
                  </TreeView>
            </Box>
      )
}


function DashboardSkeleton() {

      return (

            <Box sx={{ display: 'flex', flexDirection: 'column' }} gap={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                        <Skeleton variant='circular' width={22} height={22} sx={{ mr: 2 }} />
                        <Skeleton width={307} height={35} />
                        <Box sx={{ flexGrow: 1 }} />
                        <Skeleton width={200} height={50} />
                  </Box>

                  <Box sx={{ display: 'grid', width: '100%', gridTemplateColumns: '1fr 1fr 1fr 1fr', columnGap: 4 }}>
                        <Skeleton sx={{ borderRadius: 1 }} variant="rectangular" width={307} height={150} />
                        <Skeleton sx={{ borderRadius: 1 }} variant="rectangular" width={307} height={150} />
                        <Skeleton sx={{ borderRadius: 1 }} variant="rectangular" width={307} height={150} />
                        <Skeleton sx={{ borderRadius: 1 }} variant="rectangular" width={307} height={150} />
                  </Box>
                  <Box sx={{ display: 'grid', width: '100%', gridTemplateColumns: '2fr 2fr', columnGap: 4 }}  >
                        <Skeleton sx={{ borderRadius: 1 }} variant="rectangular" width={630} height={305} />
                        <Skeleton sx={{ borderRadius: 1 }} variant="rectangular" width={630} height={305} />
                  </Box>
            </Box>


      )
}
