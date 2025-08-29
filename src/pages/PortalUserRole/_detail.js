import React, { useState } from 'react';
import { Button, Checkbox, Dialog, DialogContent, Divider, IconButton, ListItemIcon, ListItemText, MenuItem, MenuList, Paper, TextField, Typography } from '@mui/material';
import { StyledDialogAction, StyledDialogHeader, StyledIconButton } from '../../components';
import { Close, Delete, Edit } from '@mui/icons-material';
import Icon from '@mui/material/Icon';
import AddIcon from '@mui/icons-material/Add';
import { Box } from '@mui/system';
// import { useStandardSchema } from '../../features';

let schema = [
      // {
      //       menuName: 'Finance Dashboard',
      //       iconName: 'dashboard',
      //       isMenuShow: true,
      //       isDefault: true,
      //       fe_route: 'finance-dashboard',
      //       actions: {
      //             RegionList: true,
      //             RegionDetail: true,
      //             DeleteRegion: false,
      //             CreateRegion: false,
      //       }
      // },
      // {
      //       menuName: 'Admin Dashboard',
      //       iconName: 'dashboard_customize',
      //       isMenuShow: true,
      //       fe_route: 'admin-dashboard',
      //       actions: {
      //             RegionList: true,
      //             RegionDetail: true,
      //             DeleteRegion: false,
      //             CreateRegion: false,
      //       }
      // },
      // {
      //       menuName: 'Locations',
      //       iconName: 'place',
      //       isMenuShow: true,
      //       children: [
      //             {
      //                   collectionName: 'region',
      //                   menuName: 'Region',
      //                   isMenuShow: true,
      //                   iconName: 'public',
      //                   fe_route: 'regions',
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'township',
      //                   menuName: 'Township',
      //                   isMenuShow: true,
      //                   iconName: 'location_city',
      //                   fe_route: 'township',
      //                   actions: {
      //                         TownshipList: true,
      //                         TownshipDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'villageTract',
      //                   menuName: 'Village Tract',
      //                   isMenuShow: true,
      //                   iconName: 'park',
      //                   fe_route: 'village-tracts',
      //                   actions: {
      //                         VillageTractList: true,
      //                         VillageTractDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'office',
      //                   menuName: 'office',
      //                   isMenuShow: true,
      //                   iconName: 'work',
      //                   fe_route: 'office',
      //                   actions: {
      //                         OfficeList: true,
      //                         OfficeDetail: true
      //                   }
      //             },
      //       ],
      // },
      // {
      //       menuName: 'Manage Accounts',
      //       iconName: 'manage_accounts',
      //       isMenuShow: true,
      //       children: [
      //             {
      //                   collectionName: 'portalUsers',
      //                   menuName: 'Web Users',
      //                   iconName: 'account_circle',
      //                   fe_route: 'portal-users',
      //                   isMenuShow: true,
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'committees',
      //                   menuName: 'Committee',
      //                   iconName: 'diversity_3',
      //                   fe_route: 'committees',
      //                   isMenuShow: true,
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'members',
      //                   menuName: 'Member',
      //                   iconName: 'diversity_2',
      //                   fe_route: 'members',
      //                   isMenuShow: true,
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'shop',
      //                   menuName: 'Shop',
      //                   iconName: 'store',
      //                   fe_route: 'shops',
      //                   isMenuShow: true,
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             },
      //       ]
      // },
      // {
      //       menuName: 'Permission',
      //       iconName: 'admin_panel_settings',
      //       isMenuShow: true,
      //       children: [
      //             {
      //                   collectionName: 'portalUserRoles',
      //                   menuName: 'Roles',
      //                   iconName: 'settings_account_box',
      //                   fe_route: 'portalUserRoles',
      //                   isMenuShow: true,
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             },
      //             {
      //                   collectionName: 'schema',
      //                   menuName: 'Schema',
      //                   iconName: 'account_tree',
      //                   fe_route: 'schema',
      //                   isMenuShow: false,
      //                   actions: {
      //                         RegionList: true,
      //                         RegionDetail: true
      //                   }
      //             }
      //       ]
      // },
]
const RoleDetailDialog = (props) => {
      // const { standardSchema } = useStandardSchema();
      const { isOpen, data, mode } = props.dialogProps;
      schema = data.permission_schema;
      const [moduleDetailProps, setModuleDetailProps] = useState({ isOpen: false, mode: mode, data: [] });

      function handleOnItemClick(rowData) {
            setModuleDetailProps({ isOpen: true, mode: mode, data: rowData })
      }

      return (
            <Dialog open={isOpen} maxWidth='sm' fullWidth>
                  <StyledDialogHeader title={mode == 'create' ? 'Create New Role' : data.name + ' Role'}>
                        <StyledIconButton
                              label={'Close'}
                              onClick={() => moduleDetailProps.isOpen ? setModuleDetailProps({ isOpen: false, mode: mode, data: schema }) : props.onClose()}>
                              <Close fontSize='small' />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  {
                        moduleDetailProps.isOpen
                              ? <ModuleDetail
                                    moduleDetailProps={moduleDetailProps}
                                    onUpdate={() => setModuleDetailProps({ isOpen: false, mode: mode, data: [] })} />
                              : <RoleDetail
                                    mode={mode}
                                    handleOnItemClick={handleOnItemClick}
                                    data={schema}
                                    onClose={props.onClose} />
                  }

            </Dialog >
      )
}

export default RoleDetailDialog;

const RoleDetail = (props) => {

      return (
            <>
                  <DialogContent>
                        {props.mode == 'create' && <TextField sx={{ border: '0px solid #fff' }} label='Role Name' size='small' fullWidth />}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant='caption'>Allowed Modules</Typography>
                              <Button startIcon={<AddIcon />} size={'small'} onClick={() => console.log('Clicked on add new module button!')}>
                                    <span>Add Module</span>
                              </Button>
                        </Box>

                        <Paper variant='outlined' sx={{ width: '100%', }}>
                              <ModuleList data={props.data} onClickItem={props.handleOnItemClick} />
                        </Paper>

                  </DialogContent>

                  <StyledDialogAction>
                        <Button variant='outlined' onClick={props.onClose}>Close</Button>
                        <Button variant='contained' onClick={() => console.log(schema)}>Update</Button>
                  </StyledDialogAction>
            </>
      )
}

const ModuleDetail = (props) => {
      const { mode, data } = props.moduleDetailProps;
      const { iconName, menuName, actions, children, schemaIndex } = data;
      console.log(mode)
      return (
            <>
                  <DialogContent>
                        <Box sx={{ display: 'flex', mb: 2 }}>
                              <Paper variant='outlined' sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4, height: 'auto', width: 71, borderStyle: 'dashed' }}>
                                    <Icon fontSize='large'>{iconName}</Icon>
                              </Paper>

                              {/* Populate Module Level Data */}
                              <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', ml: 4, }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                          <Typography variant='h5' sx={{ mr: 2, mb: 0 }}>Module Name </Typography>
                                          <Typography variant='h6'>{menuName}</Typography>
                                    </Box>

                                    {/* <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                          <CheckBoxItem checkVal={isDefault} schemaUpdatePath={{ 'type': 'B', schemaIndex }} label='Is Default Module?' />
                                    </Box> */}
                              </Box>
                        </Box>

                        {
                              // Populate Children or Actions
                              children?.length > 0
                                    ? <ChildMenuList data={children} schemaIndex={schemaIndex} />
                                    : <ActionList data={actions} schemaIndex={schemaIndex} />
                        }
                  </DialogContent>

                  <StyledDialogAction>
                        <Button variant='outlined' onClick={(props.onUpdate)}>Close</Button>
                        <Button variant='contained' onClick={(props.onUpdate)}>Update</Button>
                  </StyledDialogAction>
            </ >
      )
}

const ActionList = (props) => {

      return (
            <>
                  <Typography variant="caption" color="initial">Actions</Typography>
                  <Paper variant='outlined'>
                        {
                              props.data &&
                              Object.entries(props.data).map((item, idx) => {
                                    return (
                                          <CheckBoxItem key={idx} schemaUpdatePath={{ 'type': 'A', 'schemaIndex': props.schemaIndex }} checkVal={item[1]} label={item[0]} />
                                    )
                              })
                        }
                  </Paper>
            </>
      )
}

// Input: data {menuName, isMenuShow, iconName, action}
const ChildMenuList = (props) => {

      return (
            <>
                  <Typography variant="h6" color="initial" sx={{ fontSize: '16px', fontWeight: 400, mt: '22px', mb: '6px' }}>Child Menu</Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <Typography variant="caption" color="initial" sx={{ width: 70, ml: 2 }}>Icon</Typography>
                        <Typography variant="caption" color="initial" sx={{ width: 180 }}>Menu Name</Typography>
                        <Typography variant="caption" color="initial">Actions</Typography>
                  </Box>

                  {
                        props.data.map((item, idx) => {
                              const { menuName, isMenuShow, iconName, actions } = item;
                              return (
                                    <>
                                          <Divider />
                                          <Box key={idx} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>

                                                {/* Icon */}
                                                <Box sx={{ pt: '10px', pl: '2px', minWidth: 50, ml: 2 }}><ListItemIcon><Icon fontSize='small'>{iconName}</Icon> </ListItemIcon></Box>

                                                {/* Menu */}
                                                <CheckBoxItem schemaUpdatePath={{ 'type': 'C', 'schemaIndex': props.schemaIndex, 'childIndex': idx }} checkVal={isMenuShow} label={menuName} />

                                                {/* Actions */}
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                      {Object.entries(actions).map((item, index) => {
                                                            return (<CheckBoxItem key={index} schemaUpdatePath={{ 'type': 'D', 'schemaIndex': props.schemaIndex, 'childIndex': idx }} checkVal={item[1]} label={item[0]} />)
                                                      })}
                                                </Box>
                                          </Box>
                                    </>
                              )
                        })
                  }
            </>

      )
}

const CheckBoxItem = (props) => {
      const [val, setVal] = useState(props.checkVal);

      function handleOnChange(v) {
            setVal(v.target.checked);
            if (props.schemaUpdatePath.type === 'A') {
                  schema[props.schemaUpdatePath.schemaIndex].actions[props.label] = v.target.checked
            }
            if (props.schemaUpdatePath.type === 'B') {
                  schema[props.schemaUpdatePath.schemaIndex].isDefault = v.target.checked
            }
            if (props.schemaUpdatePath.type === 'C') {
                  schema[props.schemaUpdatePath.schemaIndex].children[props.schemaUpdatePath.childIndex].isMenuShow = v.target.checked
            }
            if (props.schemaUpdatePath.type === 'D') {
                  schema[props.schemaUpdatePath.schemaIndex].children[props.schemaUpdatePath.childIndex].actions[props.label] = v.target.checked
            }
      }

      return (
            <Box sx={{ display: 'flex', flexDirection: 'row', minWidth: 180 }}>
                  <Checkbox checked={val} onChange={handleOnChange} />
                  <Typography variant="body1" color="initial">{props.label}</Typography>
            </Box>
      )
}

const ModuleList = (props) => {
      return (
            <MenuList sx={{ p: 0 }}>
                  {
                        props.data &&
                        props.data.map((item, idx) => {
                              return (
                                    <ModuleItem key={idx} data={{ ...item, 'schemaIndex': idx }} onClick={() => props.onClickItem({ ...item, 'schemaIndex': idx })} />
                              )
                        })
                  }
            </MenuList>
      )
}

const ModuleItem = (props) => {
      const [show, isShow] = useState(false);
      const { menuName, iconName, children, isDefault } = props.data;
      const [checkVal, setCheckVal] = useState(isDefault);

      function changeCheckVal(e) {
            setCheckVal(e.target.checked);
            schema[props.schemaIndex].isDefault = e.target.checked
            schema.map((item, idx) => {
                  if (idx !== props.schemaIndex) {
                        return (schema[props.schemaIndex].isDefault = false)
                  }
            })
      }

      return (
            <MenuItem disableRipple onMouseOver={() => isShow(true)} onMouseLeave={() => isShow(false)} sx={{ margin: 0 }}>
                  <ListItemIcon><Icon fontSize='small'>{iconName}</Icon> </ListItemIcon>
                  <ListItemText>  {menuName} </ListItemText>
                  {show
                        ? <>
                              {!children?.length && <>Set as default: <Checkbox checked={checkVal} onChange={changeCheckVal} /></>}
                              <IconButton onClick={props.onClick}>
                                    <Edit />
                              </IconButton>
                              <IconButton onClick={() => console.log('On delete button click')}>
                                    <Delete />
                              </IconButton>
                        </>
                        : <>
                              {children?.length &&
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                          {`(${children?.length} child menu)`}
                                    </Typography>}
                              {checkVal &&
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                          ~ Default page
                                    </Typography>}

                        </>
                  }

            </MenuItem>
      )
}