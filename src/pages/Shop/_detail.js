import React, { useEffect, useState } from "react";
import { Box, Typography, MenuItem, Divider, Tooltip } from "@mui/material";
import { useLocation, useNavigate, useParams } from "react-router-dom";
//LOCAL
import { useShop, useThemeSetting, useUser } from "../../features";
import { useConfirmDialog } from '../../providers';
import { useNoti } from "../../providers";
import {
      MenuPopper, SessionBox,StatusChip, ShadowBox, StyledIconButton, ReadOnlyTextBox, ChangePhoneNumberDialog, LoadingButton, StyledTabs, StyledTab
} from "../../components";
import LocationIndicator from "../../components/Box/LocationIndicator";
import { MoreHoriz } from "@mui/icons-material";
import AddIcon from '@mui/icons-material/Add';
import SettlementList from "./__settlementList";
import CreateSettlementDialog from "./__createSettlement";
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import IconButton from '@mui/material/IconButton';
import InvoicesTabContent from "./_invoicesList";
import { getTotalAmountFromArray } from "../../utils/arrayFunc";
import ImageResizerDialog from "../../components/Inputs/ResizableImageUploader/ImageResizerDialog";
import imageCompression from 'browser-image-compression';
/**
 * ## Committee detail dialog
 * @param {Boolean} isOpen if true, dialog is shown
 * @param {Object} selected Committee id to pass for detail
 * @param {Function} handleClose Callback function to close the dialog
 * @returns 
 */
const ShopDetails = () => {
      const { showNoti } = useNoti();
      const [shop, setShop] = React.useState(null);
      const [anchorEl, setAnchorEl] = React.useState(null);
      const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
      const [changePhNo, setChangePhNo] = React.useState({ isOpen: false, isError: false, isLoading: false, errorMessage: "" });
      const showPopper = Boolean(anchorEl);

      const shopProfileImageRef = React.useRef(null);
      const [open, setOpen] = React.useState(false);
      const [shopProfileFile, setShopProfileFile] = React.useState(null);

      const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
      const { shopid } = useParams();
      const { hasPermission } = useUser();
      const { mode } = useThemeSetting();

      const {
            editShopPic,
            resetShopPin,
            deactivateShop,
            activateShop,
            getShopListByFilter,
            getShopDetail,
            changeShopPhoneNumber
      } = useShop();

      /**
       * Eg. like after activated or deactivated shop, need to refresh current shop detail  
       */
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      React.useEffect(() => {
            getShopDetail(shopid).then(data => {
                  setShop(data);
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            });
      }, [shopid, refreshFlag]);

      const handleResetPin = (shopId) => {
            resetShopPin(shopId).then(statusCode => {
                  if (statusCode == 200) {
                        showNoti('Shop pin reset successfully', 'success');
                  }
                  else if (statusCode == 207) {
                        showNoti('Shop pin has been reset successfully but fail to SMS to shop', 'warning');
                  }
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            });
      }

      const handleActivateShop = (shopId) => {
            activateShop(shopId).then(statusCode => {
                  if (statusCode == 200) {
                        showNoti('Activated shop successfully!', 'success');
                  }
                  else if (statusCode == 304) {
                        showNoti('Shop already activated!', 'error');
                  }
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            }).finally(() => {
                  setRefreshFlag(!refreshFlag);
                  getShopListByFilter();
            })
      }

      const handleDeactivateShop = (shopId) => {
            deactivateShop(shopId).then(statusCode => {
                  if (statusCode == 200) {
                        showNoti('Deactivated shop successfully!', 'success');
                  }
                  else if (statusCode == 304) {
                        showNoti('Shop already deactivated!', 'error');
                  }
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            }).finally(() => {
                  setRefreshFlag(!refreshFlag);
                  getShopListByFilter();
            })
      }

      const handleResizerDialogClose = () => {
            setShopProfileFile(null);
            setOpen(false);
      }

      const handleImageUpload = async (event) => {
            const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
            const file = event.target.files[0];

            const options = {
                  maxSizeMB: 1,
                  maxWidthOrHeight: 1024,
                  useWebWorker: true,
                }
              const compressImage =  await imageCompression(file, options);

            if (compressImage.size > maxSizeInBytes) {
                  showNoti('File size exceeds the limit (5MB)', 'error');
            } else {
               setShopProfileFile(compressImage)
               setOpen(true);
               handleOnCrop()
            }
      };

      const handleOnCrop = async (v) => {
            if (v) {
                  const reqData = { profile_image_path: v.file, old_profile: shop.profile, shopid };
                  editShopPic(reqData);
                  showNoti('Profile image is successfully updated', 'success');
                  setRefreshFlag(!refreshFlag);
                  getShopDetail(shopid).then(data => {
                        setShop(data);
                  }).catch(errMsg => {
                        console.log(errMsg)
                        showNoti(errMsg, 'error');
                  });
            }
      }

      const openChangePhNoDialog = () => {
            setChangePhNo(prevState => ({ ...prevState, isOpen: true }));
      }

      const closeChangePhNoDialog = () => {
            setChangePhNo({ isOpen: false, isError: false, isLoading: false, errorMessage: '' });
      }

      const onChangePhNumber = (phone_no) => {
            let shopData = {
                  _id: shopid,
                  phone_no
            };
            changeShopPhoneNumber(shopData).then(statusCode => {
                  if (statusCode == 200) {
                        showNoti('Shop Phone number is changed successfully!', 'success');
                  }
                  closeChangePhNoDialog();
                  setRefreshFlag(!refreshFlag);
            }).catch(errMsg => {
                  setChangePhNo(prevState => ({ ...prevState, isLoading: false, isError: true, errorMessage: errMsg }));
            })
      }

      const [tab, setTab] = useState(0);
      const navigate = useNavigate();
      const location = useLocation();
      const path = location.pathname;

      const hash = location.hash;

      useEffect(() => {
            if (hash === '#invoices') {
                  setTab(0)
            } else if (hash === '#settlement') {
                  setTab(1)
            } else {
                  setTab(0)
            }
      }, [hash]);

      const openImageUpload = () => {
            if(shopProfileImageRef?.current){
                  shopProfileImageRef.current.click();
            }
      }

      return (
            shop &&
            <>
                  <ChangePhoneNumberDialog
                        title="Change Shop Phone Number"
                        isOpen={changePhNo.isOpen}
                        handleClose={closeChangePhNoDialog}
                        submit={(phone_no) => onChangePhNumber(phone_no)}
                        isError={changePhNo.isError}
                        errorMessage={changePhNo.errorMessage}
                        isLoading={changePhNo.isLoading}
                  />
                  <ConfirmDialog />
                  {dialogProps.isOpen &&
                        <CreateSettlementDialog
                              dialogProps={dialogProps}
                              handleClose={() => setDialogProps({
                                    data: {}, isOpen: false, mode: 'view'
                              })}
                              onCreateSuccess={() => { setRefreshFlag(!refreshFlag) }}
                        />
                  }

                  <MenuPopper anchorEl={anchorEl} open={showPopper} handleClose={() => setAnchorEl(null)}>
                        {
                              hasPermission('shopResetPIN') && shop.shop_type === 'partner' &&
                              <>
                                    <MenuItem
                                          onClick={() => {
                                                showConfirmDialog({
                                                      type: 'warning',
                                                      title: 'Reset the shop pin?',
                                                      description: `Are you sure you want to reset the pin for ${shop.mm_name} shop`,
                                                      handleConfirm: () => handleResetPin(shop._id)
                                                })
                                          }}  >
                                          Reset PIN
                                    </MenuItem>
                                    <Divider />
                              </>
                        }
                        {
                              hasPermission('changeShopPhoneNumber') && shop.shop_type === 'partner' &&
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
                        {
                              hasPermission('activateDeactivateShop') &&
                              <MenuItem
                                    onClick={() => {
                                          showConfirmDialog({
                                                type: shop.is_active ? 'error' : 'warning',
                                                title: `${shop.is_active ? 'Deactivate' : 'Activate'} the shop?`,
                                                description: `Are you sure you want to ${shop.is_active ? 'deactivate' : 'activate'} ${shop.mm_committee_name} shop.`,
                                                handleConfirm: () => {
                                                      shop.is_active ?
                                                            handleDeactivateShop(shop._id) :
                                                            handleActivateShop(shop._id)
                                                }
                                          })
                                    }}
                              >
                                    {shop.is_active ? 'Deactivate' : 'Activate'}
                              </MenuItem>
                        }
                  </MenuPopper>

                  <SessionBox>

                        {/* shop header */}
                        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', width: '100%', background: mode === 'dark' ? '#464953' : '#F2F2F2' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '10px', gap: 8 }}>
                                          <ImageResizerDialog
                                                isOpen={open}
                                                file={shopProfileFile}
                                                aspect={1 / 1}
                                                croppedImage={handleOnCrop}
                                                handleClose={handleResizerDialogClose}
                                          />
                                    <Box>
                                          <img
                                                src={shop?.profile_image_path ? shop.profile_image_path : "/images/temp/shopLogo.jpeg"}
                                                style={{ height: '150px', width: '150px', objectFit: 'cover', borderRadius: '100%', border: `2px solid gray` }}
                                          />
                                          <input
                                                // id="imageInput"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                style={{ display: 'none' }}
                                                ref={shopProfileImageRef}
                                          />
                                          <label 
                                          //   htmlFor="imageInput"
                                          >
                                                <Tooltip title={"Edit Profile"}>
                                                      <IconButton onClick={openImageUpload} color="primary" aria-label="upload picture" component="span">
                                                            <PhotoCamera />
                                                      </IconButton>
                                                </Tooltip>
                                          </label>
                                    </Box>


                                    <Box>
                                          <Typography variant="h2" sx={{ margin: 0, marginTop: '10px' }}>{shop.mm_name}</Typography>
                                          <Typography variant="h5" sx={{ margin: 0, marginTop: '10px', color: "GrayText" }}>
                                                {shop.username}
                                          </Typography>
                                          <LocationIndicator
                                                regionName={shop.region?.mm_name}
                                                townshipName={shop.township?.mm_name} />
                                          <StatusChip type={`${shop.is_active ? 'success' : 'error'}`} text={shop.is_active ? 'Active' : 'Inactive'} sx={{ width: 'fit-content' }} />
                                    </Box>
                              </Box>
                              <Box
                                    sx={{
                                          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0)), url(${shop?.banner_image_path})`,
                                          backgroundSize: 'cover',
                                          backgroundPosition: 'center',
                                          backgroundRepeat: 'no-repeat',
                                          filter: 'blur(1px)',
                                          width: '400px',
                                          height: '200px',
                                          display: 'flex',
                                          justifyContent: 'flex-end',
                                    }}
                              >
                                    <Box>
                                          <StyledIconButton label='Actions' onClick={(e) => setAnchorEl(e.currentTarget)}>
                                                {
                                                      hasPermission('shopResetPIN') && hasPermission('changeShopPhoneNumber') && hasPermission('activateDeactivateShop') &&
                                                      <MoreHoriz sx={{color: '#000',   opacity: '1'}}/>
                                                }
                                          </StyledIconButton>
                                    </Box>
                              </Box>
                        </Box>

                        {/* shop info and Financial Info */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', padding: '20px' }}>
                              <                 Typography variant={'h6'} color={'text.primary'}>Shop Info</Typography>
                              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', columnGap: '30px', width: '100%' }}>
                                    <ReadOnlyTextBox label='Shop name' value={shop.mm_name} style={{ p: '10px' }} />
                                    {
                                          shop.shop_type === 'partner' &&
                                          <>
                                                <ReadOnlyTextBox label='Shop owner name (MM)' value={shop.shop_owner_mm_name} style={{ p: '10px' }} />
                                                <ReadOnlyTextBox label='Shop owner nrc number' value={shop.shop_owner_nrc_no} style={{ p: '10px' }} />
                                          </>
                                    }
                                    <ReadOnlyTextBox label='Contact Phone Number' value={shop.phone_number && shop.phone_number.length > 0 && shop.phone_number.join(", ")} style={{ p: '10px' }} />
                                    <ReadOnlyTextBox label='Address' value={shop.address} style={{ p: '10px' }} />
                                    <ReadOnlyTextBox label='Created by' value={shop.created_by} style={{ p: '10px' }} />
                                    <ReadOnlyTextBox label='Created Date & Time' value={shop.created_at} valueType={'date'} style={{ p: '10px' }} />
                                    {
                                          shop.updated_by &&
                                          <>
                                                <ReadOnlyTextBox label='Updated by' value={shop.updated_by} style={{ p: '10px' }} />
                                                {/* <ReadOnlyTextBox label='Updated Date & Time' value={shop.updated_at} valueType={'date'} style={{ p: '10px' }} /> */}
                                          </>
                                    }
                              </Box>
                              {
                                    shop?.shop_type === 'partner' && (
                                          <>
                                                <Typography variant={'h6'} color={'text.primary'}>Financial Info</Typography>
                                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', columnGap: '30px', width: '100%' }}>
                                                      <ReadOnlyTextBox label='Commission' value={shop.commision_rate + '%'} style={{ p: '10px' }} />
                                                      <ReadOnlyTextBox label='Wallet Balance' value={getTotalAmountFromArray(shop?.point_amount)} valueType={'number'} style={{ p: '10px' }} />
                                                      <ReadOnlyTextBox label='Earned Amount' value={shop.earned_amount} valueType={'number'} style={{ p: '10px' }} />
                                                </Box>
                                          </>
                                    )
                              }
                        </Box>

                        {/* invoice list and settlement list */}
                        {
                              shop?.shop_type === 'partner' && (
                                    <>
                                          <Box sx={{ width: '100%', mt: 10, mb: 5 }}>
                                                <StyledTabs value={tab}>
                                                      <StyledTab label='Invoice List' id={0} onClick={() => navigate(path + '#invoices')} />
                                                      <StyledTab label='Settlement List' id={0} onClick={() => navigate(path + '#settlement')} />
                                                </StyledTabs>
                                          </Box>

                                          <Box sx={{ width: '100%' }}>
                                                {tab == 0 && (
                                                      <ShadowBox
                                                            title="Invoice List"
                                                      >
                                                            <InvoicesTabContent />
                                                      </ShadowBox>
                                                )}
                                                {tab == 1 && (
                                                      <ShadowBox
                                                            title="Settlement List"
                                                            ActionComp={
                                                                  <LoadingButton
                                                                        isLoading={false}
                                                                        label="Create"
                                                                        onClick={() => setDialogProps({ shop: shop, isOpen: true, mode: 'create' })}
                                                                        loadingIconSize={20}
                                                                        action="createSettlementUnderShopDetail"
                                                                        variant="outlined"
                                                                  >
                                                                        <AddIcon sx={{ mr: 1 }} />
                                                                        Create
                                                                  </LoadingButton>
                                                            }
                                                      >
                                                            <SettlementList shop={shop} />
                                                      </ShadowBox>
                                                )}
                                          </Box>
                                    </>
                              )
                        }

                  </SessionBox >
                  {/* </Dialog> */}
            </>
      )
}

export default ShopDetails;
