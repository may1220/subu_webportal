import { Box } from '@mui/material'
import React from 'react'
import Dropdown from './Dropdown'

const MemberSelector = (props) => {
    const member_types = ['Beneficiary', 'Non-beneficiary'];
    const dataSource = member_types.map(x => ({label: x}));
    
    const onMemberTypeSelect = (memberType) => {
        props.onMemberTypeSelect(memberType?.label);
    }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '15px', ...(props.sx ?? {}) }}>
        <Dropdown dataSource={dataSource} placeholder="Select member type" selectedOption={onMemberTypeSelect} iniValue={props.iniValue}
            errMsg={props.errMsg} 
        />
    </Box>
  )
}

export default MemberSelector