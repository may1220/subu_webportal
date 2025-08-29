import { Box } from "@mui/material"
import Dropdown from "./Dropdown"
import React from "react"

const ProductTypeSelector = (props) => {
    const product_types = ["Available", 'Not-Available'];
    const dataSource = product_types.map(x => ({ label: x }));

    const onProductTypeSelect = (productType) => {
        props.onProductTypeSelect(productType?.label);
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '15px', ...(props.sx ?? {}) }}>
            <Dropdown dataSource={dataSource} placeholder="Select product type" selectedOption={onProductTypeSelect} iniValue={props.iniValue} errMsg={props.errMsg}
            />
        </Box>
    )
}

export default ProductTypeSelector