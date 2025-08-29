import React from 'react';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, LocationSelector, SearchBox, StyledTab, StyledTabs, SessionBox, SessionBoxTabPanel, SessionBoxHeader, SessionBoxContent, ClearFilterButton, StyledIconButton, LoadingButton } from '../../components';
import CreateShopDialog from './_create';
import { useMetaData, useShop, useUser } from '../../features';
import { useLocation, useNavigate } from 'react-router-dom';
import { formatVal } from '../../utils/string';
import EditIcon from "@mui/icons-material/Edit";
import { getTotalAmountFromArray } from '../../utils/arrayFunc';

const columns = [
      { id: 'mm_name', label: 'Shop Name', minWidth: 100 },
      { id: 'user_name', label: 'Phone Number [User ID]', minWidth: 100 },
      { id: 'point_amount', label: 'Wallet Balance', minWidth: 100 },
      { id: 'earned_amount', label: 'Earned Amount', minWidth: 100 },
      { id: 'commision', label: 'Commission %', minWidth: 100 },
      { id: 'region_name', label: 'Region', minWidth: 100 },
      { id: 'township_name', label: 'Township', minWidth: 100 },
      { id: 'type', label: 'Type', minWidth: 100 },
      { id: 'actions', label: 'Actions', minWidth:100 }
];


const ShopListPage = () => {
      const {
            shops,
            isLoading,
            isError,
            errorMessage,
            currentPage,
            rowsPerPage,
            totalRows,
            searchTerm,
            statusFilter,
            regionIdFilter,
            townshipIdFilter,
            getShopListByFilter,
            changeStatusFilter,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeRegionIdFilter,
            changeTownshipIdFilter
      } = useShop();
      const { refreshMetaData } = useMetaData();
      const [tab, setTab] = React.useState(0);
      const [resetFlag, setResetFlag] = React.useState(false);
      const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const location = useLocation();
      const { pathname, hash } = location;
      const navigate = useNavigate();
      const { hasPermission } = useUser();

      const editShop = (val) => {
            setDialogProps({
                  data: {
                        ...val,
                  },
                  isOpen: true,
                  mode: 'edit'
            })
      };

      const createData = (shop) => {
            return {
                  ...shop,
                  point_amount: formatVal(getTotalAmountFromArray(shop?.point_amount), 'number'),
                  // credit_point: formatVal(shop.credit_point, 'number'),
                  earned_amount: formatVal(shop.earned_amount, 'number'),
                  phone_number: shop.phone_number + ', ',
                  region_name: shop.region?.mm_name ?? '-',
                  township_name: shop.township?.mm_name ?? '-',
                  user_name: shop?.username ?? '-',
                  commision: shop?.commision_rate ?? '-',
                  type: shop?.shop_type ?? '-',
                  actions: hasPermission('editShop') && shop.is_active !== true ? (
                        <StyledIconButton onClick={(e) => { e.stopPropagation(); editShop(shop) }} label="Edit">
                              <EditIcon sx={{ paddig: '10px' }} />
                        </StyledIconButton>
                  ) : null,
            }
      }

      const handleOnRowClick = (val) => {
            if (!hasPermission('viewShopDetail')) return;

            navigate(val._id, { state: { name: val.mm_name, hash: hash } });
      };

      const handleSearchBox = (val) => {
            changeSearchTerm(val)
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      const handleLocationSelected = (location) => {
            changeRegionIdFilter(location.region?.id ?? '');
            changeTownshipIdFilter(location.township?.id ?? '');
      }

      React.useEffect(() => {
            getShopListByFilter();
      }, [currentPage, rowsPerPage, searchTerm, statusFilter, regionIdFilter, townshipIdFilter, refreshFlag]);

      React.useEffect(() => {
            changeCurrentPage(0);
            refreshMetaData(['office']);
      }, []);

      React.useEffect(() => {
            if (hash == '#active') {
                  setTab(0);
                  changeStatusFilter('active');
            } else if (hash == '#inactive') {
                  setTab(1);
                  changeStatusFilter('inactive');
            } else {
                  setTab(0);
                  changeStatusFilter('active');
            }
      }, [hash])

      function handleOnSwitch(status) {
            navigate(pathname + `#${status}`)
            changeStatusFilter(status)
      }

      return (
            hasPermission('viewShopList') &&
            <>
                  {dialogProps.isOpen && <CreateShopDialog dialogProps={dialogProps} handleClose={() => setDialogProps({ data: {}, isOpen: false, mode: 'view' })} changeTab={setTab} />}

                  <SessionBox >
                        <SessionBoxTabPanel>
                              <StyledTabs value={tab}>
                                    <StyledTab label='Active' id={0} onClick={() => handleOnSwitch('active')} />
                                    <StyledTab label='Inactive' id={1} onClick={() => handleOnSwitch('inactive')} />
                              </StyledTabs>
                        </SessionBoxTabPanel>

                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <SearchBox
                                          reset={resetFlag}
                                          placeholder='Search by name, phone number'
                                          sx={{ width: 300, mr: 2 }}
                                          changedSearchTerm={(val) => handleSearchBox(val)} />
                                    <LocationSelector
                                          reset={resetFlag}
                                          selectedlocation={(val) => handleLocationSelected(val)}
                                          option={2} />
                                    <ClearFilterButton onClearFilter={() => setResetFlag(!resetFlag)} />
                              </Box>
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={() => setDialogProps({ data: {}, isOpen: true, mode: 'create' })}
                                    loadingIconSize={20}
                                    action="createShop"
                              />
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              {/* TABLE */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={shops.map(shop => createData(shop))}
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

export default ShopListPage;
